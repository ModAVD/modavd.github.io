# 网络和按应用代理

这一页讲客体的流量怎么出模拟器，以及[按应用走代理](../guide/app-proxy)在客体和宿主两边是怎么做的。用法见使用说明，接口见[命令行](../reference/cli#proxy)和[本机 HTTP 接口](../reference/http)。

## 客体的流量怎么出去 {#path}

```mermaid
flowchart LR
  subgraph guest["客体安卓"]
    APP["应用"] --> RT{"路由"}
    RT -->|"默认：快路径"| ETH["eth0<br/>virtio-net"]
    RT -->|"eth0 不在时"| WLAN["wlan0<br/>虚拟 Wi-Fi"]
  end
  ETH --> SLIRP["slirp<br/>（模拟器里的用户态网络）"]
  WLAN --> SLIRP
  SLIRP --> HOST["宿主的网络<br/>以普通程序的身份连出去"]
```

- **不用 netsim**：开机参数关掉了 `WiFiPacketStream`、`BluetoothEmulation`、`Uwb` 三个特性。同一个 Windows 用户的所有模拟器共用一个 netsimd 进程，它一卡死，所有实例都开不了机。关掉以后，Wi-Fi 由模拟器自己的 hostapd 加 slirp 提供，没有蓝牙。
- **slirp**：客体的网络全部由模拟器进程里的 slirp 转成宿主上的普通套接字，宿主上看就是 qemu 进程自己在连网。客体里 `10.0.2.2` 就是宿主的 `127.0.0.1`，`10.0.2.3` 是 slirp 提供的 DNS。
- **快路径**：虚拟 Wi-Fi 单走只有约 6 MB/s。管理器每次开机后的设置里会跑 `mas-wifi-fastpath.sh`：
  - Wi-Fi 保持连接，应用看到的网络类型仍是 Wi-Fi；
  - 加一条策略路由（优先级 15000），让本机发出的流量走 eth0（「移动数据」，普通的 virtio-net）；
  - 把 TCP 缓冲调到 eth0 的大小，打开「移动数据始终开启」；
  - 后台每 10 秒补一次规则；eth0 不在时规则失效，自动回落到 Wi-Fi。
  - 不再执行 `gsm meter`：它会装一个 2 GB 的流量套餐，用完就断流。
- **我们对 slirp 的补丁**（模拟器补丁里的几条）：
  - 每个 TCP 连接的缓冲从 8 KiB 提到 128 KiB，原来单连接约 30 MB/s 封顶；
  - Windows 上不把 POLLHUP / POLLERR 当带外数据，修的是下载末尾丢字节；
  - 用 `SO_ERROR` 判断非阻塞连接失败，失败时给客体回 RST；
  - Windows 上轮询全部 slirp 套接字，不再只看前 128 个；
  - ICMP 回落成 UDP 时，那些套接字 10 秒过期、最多留 64 个；
  - 宿主侧 TCP 保活（3 秒 / 1 秒 / 5 次），可以用 `ANDROID_EMU_SLIRP_TCP_KEEPALIVE` 改。
- **宿主上的端口**：实例 `i` 的控制台端口是 `20000 + 10 × i`，adb 是再加 1，gRPC 再加 2。ModAVD 用自己的 adb server（20050），不用默认的 5037。
- 管理器自己下载组件、更新时走宿主的代理设置（先看 `HTTPS_PROXY` / `HTTP_PROXY`，再看 Windows 的手动代理），和客体网络无关。

## 按应用走代理 {#app-proxy}

名单里的应用的流量，在客体里被截下来，交给一个守护程序，再经 slirp 送到宿主上用户自己的代理程序（Clash 这类）。名单外的应用和宿主本身不受影响，所以不用开 VPN 或改系统代理。

```mermaid
flowchart TD
  A["名单里的应用（uid U）"] --> M["iptables mangle OUTPUT<br/>按 uid 选中，打标记<br/>私网、回环直接放行"]
  N["netd 代应用发的 DNS"] --> R2["ip rule 8991 / 8992<br/>按 uid 范围和 53 端口"]
  M --> R1["ip rule 8990：带标记的<br/>走表 8990，从 lo 回本机"]
  R2 --> R1
  R1 --> T["PREROUTING TPROXY<br/>127.0.0.1:18990"]
  T --> D["modavd-proxyd（root）<br/>TCP：认出域名后 CONNECT<br/>UDP：SOCKS5 UDP ASSOCIATE<br/>DNS：经代理用 TCP 查"]
  D --> S["slirp → 10.0.2.2:端口<br/>= 宿主 127.0.0.1:端口"]
  S --> P["用户的代理程序"]
  P --> I["互联网"]
```

### 客体这边：`modavd-proxyd` {#guest}

- 守护程序是管理器仓库里的 Go 程序，编成 linux/amd64，嵌在 `modavd.exe` 和 `ModAVD.exe` 里。开机后推到 `/data/local/tmp/modavd-proxy/`，以 root 运行，不会被低内存回收。同目录有 `config.json`（代理地址、应用名单、DNS 服务器）和 `state.json`（运行状态）。
- **怎么选中应用**：读 `/data/system/packages.list`，把包名换成 uid（共享 uid 的应用一起走代理）。它盯着这个目录，应用装上、卸掉、更新以后会重新设规则。
- **规则**：
  - mangle 表里三条自己的链，从 OUTPUT 和 PREROUTING 的最前面跳进去，不碰 netd 的链。
  - OUTPUT：名单里的 uid 发的 TCP、UDP 打标记，私网、回环、组播放行，其他协议（比如 ICMP）丢掉。
  - 策略路由：带标记的包走一张只有一条 `local` 路由的表，从 lo 回到本机，再在 PREROUTING 被 TPROXY 交给守护程序（TCP、UDP 都是 18990 端口）。
  - netd 替应用发的 DNS，套接字是 netd 开的，按 uid 匹配不到，所以另加两条按 uid 范围加 53 端口的策略路由接住。客体自带的 `ip` 太旧，这两条直接用 netlink 写。
  - 名单里应用的 IPv6 一律禁止。
  - 这些路由的优先级都排在 netd 和快路径前面。守护程序每 5 秒查一次，netd 重启冲掉了就补回。
- **转发**：
  - TCP：先看连接开头的 TLS SNI 或 HTTP Host 认出域名，按域名经 SOCKS5 或 HTTP CONNECT 连代理。这样代理那边能自己解析、自己套规则；认不出才按 IP 连。目标是私网或回环的拒绝，免得成了开放代理。
  - UDP：每个应用套接字第一次发包时建一条 SOCKS5 UDP 关联；HTTP 代理或代理不转 UDP 时，UDP 丢弃。
  - DNS：AAAA 查询回空，让应用只用 IPv4；其余经代理用 TCP 查配置里的 DNS 服务器（默认 `1.1.1.1`），回答的 TTL 写 0，免得进 netd 的共享缓存。
- **出问题时**：规则在、守护程序或代理不在，名单里的应用断网，不会退回直连；开机时规则根本没设上（守护程序起不来，或者不是经 ModAVD 开的机），这次名单里的应用是直连。

### 宿主这边 {#host}

- 设置存在 `mas-avd.json` 的 `instances.<i>.appProxy`。用户填 `127.0.0.1` 或 `localhost` 时记成客体看到的 `10.0.2.2`，所以代理程序只听本机也行。
- 「自动」会读 `ALL_PROXY`、`HTTPS_PROXY`、`HTTP_PROXY` 和 Windows 的手动代理，协议不明时去探测端口。探测先试 SOCKS5，再试 HTTP CONNECT，还可以经 SOCKS5 UDP 发一次 DNS 查询，看 UDP 通不通。
- 每次开机，设置代理排在开机后设置的最前面，让名单里的应用第一次连网就遇到规则；实例开着时改设置，马上下发。守护程序只在哈希变了才重推。

### 状态和卡片上的标记 {#status}

- 守护程序把状态写进 `state.json`：规则是否完整、代理的 TCP / UDP 是否通、名单解析出的 uid、计数。
- 管理器页面开着时，每 30 秒问一次开着的实例；实例状态或设置变了就马上问，结果推给页面。
- 卡片上猫头标记的颜色：
  - 红：下发失败、守护程序没在跑、规则挂不上、客体和宿主都连不上代理；
  - 黄：问不到状态、规则缺了正在补、最近一次经代理的连接失败但宿主能连上代理；
  - 不上色：已生效。
  - 每种颜色对应的提示和怎么办见[卡片上的猫头标记](../guide/app-proxy#mark)。
- 命令行（`modavd proxy`）、MCP（`get_app_proxy` / `set_app_proxy`）和本机 HTTP 接口最后都走管理器里同一套代码。
