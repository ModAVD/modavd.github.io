# Network and per-app proxy

This page explains how the guest's traffic leaves the engine, and how [the per-app proxy](../guide/app-proxy) is done on both the guest and the host sides. For usage see the user guide; for the interfaces see [The CLI](../reference/cli#proxy) and [Local HTTP API](../reference/http). For the virtual Wi-Fi and the fast path of Android 14 instances, see [the archive](../archive/classic-engine#network).

## How the guest's traffic goes out {#path}

```mermaid
flowchart LR
  subgraph guest["Guest Android"]
    APP["App"] --> RT{"Android picks a network"}
    RT -->|"By default"| WLAN["wlan0, shown as Wi-Fi"]
    RT -->|"When Wi-Fi is unavailable"| ETH["eth0, shown as mobile data"]
  end
  WLAN --> N2["the second virtio network card"]
  ETH --> N1["the first virtio network card"]
  N2 --> SLIRP["slirp<br/>(the user-space network inside qemu)"]
  N1 --> SLIRP
  SLIRP --> HOST["the host's network<br/>connected as an ordinary program"]
```

- **Two network cards**: `eth0` comes with the engine, and Android treats it as mobile data. `wlan0` is added by ModAVD: the start arguments give the instance one more virtio network card, and before Android's Wi-Fi starts, the KernelSU module wraps it as a connected Wi-Fi device with the image's own `virt_wifi` kernel module. It emulates no 802.11, so it is as fast as the card, and apps see a Wi-Fi network.
- On the first boot the manager saves the open network `VirtWifi`, which Android then joins by itself. If any step fails, Android uses mobile data and the boot goes on. `next_wifi = "off"` in `modavd.toml` leaves only mobile data.
- **No netsim**: the start arguments include `-no-netsim` and turn off the three features `WiFiPacketStream`, `BluetoothEmulation` and `Uwb`. All the emulators of the same Windows user share one netsimd process; when it hangs, no instance can start. There is no Bluetooth.
- **slirp**: all of the guest's network traffic is converted by slirp inside qemu into ordinary sockets on the host; on the host it just looks like the qemu process connecting by itself. `10.0.2.2` in the guest is `127.0.0.1` on the host, and `10.0.2.3` is the DNS slirp provides, which forwards only to the first server in the host's DNS list. On Windows the manager checks those servers before every start: if some do not answer, it passes only the working ones with `-dns-server`, and if none answers, a public one. `next_dns` in `modavd.toml` changes this. The Wi-Fi card gets no IPv6.
- **Our patches**, in `patches/engine/libslirp/` and `patches/engine/qemu/`:
  - When the host cannot connect, the guest gets an RST at once, so apps do not wait for their own timeout;
  - All sockets are polled with `WSAPoll`, not only the first 64;
  - Host-side TCP keepalive (3 seconds idle, 1 second apart, 5 times) ends a connection about 8 seconds after the other side goes silent; `ANDROID_EMU_SLIRP_TCP_KEEPALIVE` changes it;
  - Nothing is read while the guest's receive buffer is full, so a broken download is not taken for a finished one;
  - When ICMP falls back to UDP, those sockets expire after 10 seconds and at most 64 are kept.
- **Ports on the host**: instance `i`'s console port is `20000 + 10 × i`, adb is 1 more, gRPC 2 more. ModAVD uses its own adb server (20050), not the default 5037.
- The manager itself downloads components and updates through the host's proxy settings (first `HTTPS_PROXY` / `HTTP_PROXY`, then the manual proxy set in Windows); this has nothing to do with the guest's network.

## Per-app proxy {#app-proxy}

The traffic of the apps on the list is intercepted in the guest, handed to a daemon, and sent through slirp to the user's own proxy program on the host (a Clash-style one, for example). Apps outside the list and the host itself are not affected, so no VPN needs to be turned on and no system proxy changed.

```mermaid
flowchart TD
  A["An app on the list (uid U)"] --> M["iptables mangle OUTPUT<br/>selected by uid, marked<br/>private and loopback traffic passes"]
  N["DNS sent by netd for the apps"] --> R2["ip rule 8991 / 8992<br/>by uid range and port 53"]
  M --> R1["ip rule 8990: marked traffic<br/>goes through table 8990, back to this machine via lo"]
  R2 --> R1
  R1 --> T["PREROUTING TPROXY<br/>127.0.0.1:18990"]
  T --> D["modavd-proxyd (root)<br/>TCP: CONNECT once the domain is recognized<br/>UDP: SOCKS5 UDP ASSOCIATE<br/>DNS: queried over TCP through the proxy"]
  D --> S["slirp → 10.0.2.2:port<br/>= host 127.0.0.1:port"]
  S --> P["the user's proxy program"]
  P --> I["the Internet"]
```

### In the guest: `modavd-proxyd` {#guest}

- The daemon is a Go program in the manager repository, built for linux/amd64 and embedded in `modavd.exe` and `ModAVD.exe`. The manager puts it and `config.json` (the proxy address, the app list, the DNS servers) into ModAVD's KernelSU module (`/data/adb/modules/modavd/proxy/`); once Android has booted, the module starts it as root, and it is not reclaimed under low memory. Its running state is in `state.json` in the same directory.
- KernelSU has to be on. The manager does not start an instance that has the per-app proxy on and KernelSU off.
- **How apps are selected**: it reads `/data/system/packages.list` and turns package names into uids (apps sharing a uid go through the proxy together). It watches this directory and resets the rules after an app is installed, removed or updated.
- **Rules**:
  - Three of its own chains in the mangle table, jumped into from the top of OUTPUT and PREROUTING; netd's chains are not touched.
  - OUTPUT: TCP and UDP sent by uids on the list are marked; private, loopback and multicast traffic passes; other protocols (such as ICMP) are dropped.
  - Policy routing: marked packets go through a table with a single `local` route, come back to this machine via lo, and are handed to the daemon by TPROXY in PREROUTING (port 18990 for both TCP and UDP).
  - DNS sent by netd on behalf of the apps uses sockets opened by netd, so it cannot be matched by uid; two more policy routes by uid range plus port 53 are added to catch it. The `ip` in some images does not know protocol and port conditions, so these two are written directly with netlink.
  - IPv6 is forbidden outright for the apps on the list.
  - These routes all have priority ahead of netd's. The daemon checks every 5 seconds and puts them back if a netd restart wiped them.
- **Forwarding**:
  - TCP: first the TLS SNI or HTTP Host at the start of the connection is used to recognize the domain, and by domain the proxy is connected through SOCKS5 or HTTP CONNECT. This way the proxy can resolve and apply its own rules; only when the domain cannot be recognized is the connection made by IP. Destinations that are private or loopback are refused, so it does not become an open proxy.
  - UDP: when each app socket sends its first packet, a SOCKS5 UDP association is set up; with an HTTP proxy, or when the proxy does not carry UDP, UDP is dropped.
  - DNS: AAAA queries are answered empty, so the apps only use IPv4; the rest are queried over TCP through the proxy against the DNS servers in the config (default `1.1.1.1`), and the answer's TTL is written as 0 so it does not enter netd's shared cache.
- **When something goes wrong**: with the rules in place but the daemon or the proxy gone, the apps on the list lose the network and never fall back to direct. If the daemon does not come up at boot, the start reports an error.

### On the host {#host}

- The setting is stored in `instances.<i>.appProxy` of `mas-avd.json`. When the user enters `127.0.0.1` or `localhost`, it is stored as `10.0.2.2` as the guest sees it, so the proxy program can listen on the local machine only.
- **Use system proxy** in the manager and `--server auto` on the command line read `ALL_PROXY`, `HTTPS_PROXY`, `HTTP_PROXY` and the manual proxy set in Windows, and probe the port when the protocol is unclear. The probe tries SOCKS5 first, then HTTP CONNECT, and can also send one DNS query over SOCKS5 UDP to see whether UDP works.
- A changed setting takes effect at the next cold boot. The manager names the settings for this boot in a kernel argument, and the module does not start anything if its own copy does not match, so old settings are never used. Updating the module takes one more cold boot, which the manager does by itself.

### State and the mark on the card {#status}

- The daemon writes its state into `state.json`: whether the rules are complete, whether the proxy's TCP / UDP work, the uids resolved from the list, counters.
- While the manager window is open, it asks the running instances every 30 seconds; when an instance's state or setting changes it asks right away, and pushes the result to the page.
- The color of the cat-head mark on the card:
  - Red: the push failed, the daemon is not running, the rules cannot be put in place, or neither the guest nor the host can reach the proxy;
  - Yellow: the state could not be read, rules are missing and being put back, or the last connection through the proxy failed while this computer can reach the proxy;
  - No color: in effect.
  - For the hint and what to do for each color, see [The cat-head mark on the card](../guide/app-proxy#mark).
- The CLI (`modavd proxy`), the MCP (`get_app_proxy` / `set_app_proxy`) and the local HTTP interface all end up in the same code in the manager.