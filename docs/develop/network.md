# 网络和按应用代理

这一页讲客体的流量怎么出引擎，以及[按应用走代理](../guide/app-proxy)在客体和宿主两边是怎么做的。用法见使用说明，接口见[命令行](../reference/cli#proxy)和[本机 HTTP 接口](../reference/http)。安卓 14 实例的虚拟 Wi-Fi 和快路径见[归档](../archive/classic-engine#network)。

## 客体的流量怎么出去 {#path}

```mermaid
flowchart LR
  subgraph guest["客体安卓"]
    APP["应用"] --> RT{"安卓选网络"}
    RT -->|"默认"| WLAN["wlan0，显示为 Wi-Fi"]
    RT -->|"Wi-Fi 用不了时"| ETH["eth0，显示为移动数据"]
  end
  WLAN --> N2["第二块 virtio 网卡"]
  ETH --> N1["第一块 virtio 网卡"]
  N2 --> SLIRP["slirp<br/>（qemu 里的用户态网络）"]
  N1 --> SLIRP
  SLIRP --> HOST["宿主的网络<br/>以普通程序的身份连出去"]
```

- **两块网卡**：`eth0` 是引擎自带的，安卓把它当移动数据。`wlan0` 是 ModAVD 加的：开机参数多给一块 virtio 网卡，KernelSU 模块在安卓的 Wi-Fi 启动之前，用镜像自带的 `virt_wifi` 内核模块把它包成一块已连接的 Wi-Fi。它不模拟 802.11，速度和网卡一样，应用看到的网络类型是 Wi-Fi。
- 管理器第一次开机时存好开放网络 `VirtWifi`，安卓以后自己连。任何一步没成，安卓就用移动数据，开机照常。`modavd.toml` 里写 `next_wifi = "off"` 只留移动数据。
- **不用 netsim**：开机参数带 `-no-netsim`，并关掉 `WiFiPacketStream`、`BluetoothEmulation`、`Uwb` 三个特性。同一个 Windows 用户的所有模拟器共用一个 netsimd 进程，它一卡死，所有实例都开不了机。没有蓝牙。
- **slirp**：客体的网络全部由 qemu 里的 slirp 转成宿主上的普通套接字，宿主上看就是 qemu 进程自己在连网。客体里 `10.0.2.2` 就是宿主的 `127.0.0.1`，`10.0.2.3` 是 slirp 提供的 DNS，只转给宿主 DNS 列表里的第一个。Windows 上管理器每次开机前先检查这些 DNS，有没有回应的就用 `-dns-server` 参数只传正常的，全都没有回应时传一个公共 DNS；可以用 `modavd.toml` 的 `next_dns` 改。Wi-Fi 那块网卡不给 IPv6。
- **我们的补丁**，在 `patches/engine/libslirp/` 和 `patches/engine/qemu/`：
  - 宿主这边连不上时，马上给客体回 RST，应用不用等到自己超时；
  - 用 `WSAPoll` 轮询全部套接字，不再只看前 64 个；
  - 宿主侧 TCP 保活（空闲 3 秒、间隔 1 秒、5 次），对端失联约 8 秒后断开，可以用 `ANDROID_EMU_SLIRP_TCP_KEEPALIVE` 改；
  - 客体的接收缓冲满时不再读，免得把断掉的下载当成正常结束；
  - ICMP 回落成 UDP 时，那些套接字 10 秒过期、最多留 64 个。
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

- 守护程序是管理器仓库里的 Go 程序，编成 linux/amd64，嵌在 `modavd.exe` 和 `ModAVD.exe` 里。管理器把它和 `config.json`（代理地址、应用名单、DNS 服务器）放进 ModAVD 的 KernelSU 模块（`/data/adb/modules/modavd/proxy/`），安卓开完以后由模块以 root 启动，不会被低内存回收。运行状态写在同目录的 `state.json`。
- 要开着 KernelSU。关了 KernelSU 又开着按应用代理的实例，管理器不让开机。
- **怎么选中应用**：读 `/data/system/packages.list`，把包名换成 uid（共享 uid 的应用一起走代理）。它盯着这个目录，应用装上、卸掉、更新以后会重新设规则。
- **规则**：
  - mangle 表里三条自己的链，从 OUTPUT 和 PREROUTING 的最前面跳进去，不碰 netd 的链。
  - OUTPUT：名单里的 uid 发的 TCP、UDP 打标记，私网、回环、组播放行，其他协议（比如 ICMP）丢掉。
  - 策略路由：带标记的包走一张只有一条 `local` 路由的表，从 lo 回到本机，再在 PREROUTING 被 TPROXY 交给守护程序（TCP、UDP 都是 18990 端口）。
  - netd 替应用发的 DNS，套接字是 netd 开的，按 uid 匹配不到，所以另加两条按 uid 范围加 53 端口的策略路由接住。有的镜像自带的 `ip` 不认协议和端口条件，所以这两条直接用 netlink 写。
  - 名单里应用的 IPv6 一律禁止。
  - 这些路由的优先级都排在 netd 前面。守护程序每 5 秒查一次，netd 重启冲掉了就补回。
- **转发**：
  - TCP：先看连接开头的 TLS SNI 或 HTTP Host 认出域名，按域名经 SOCKS5 或 HTTP CONNECT 连代理。这样代理那边能自己解析、自己套规则；认不出才按 IP 连。目标是私网或回环的拒绝，免得成了开放代理。
  - UDP：每个应用套接字第一次发包时建一条 SOCKS5 UDP 关联；HTTP 代理或代理不转 UDP 时，UDP 丢弃。
  - DNS：AAAA 查询回空，让应用只用 IPv4；其余经代理用 TCP 查配置里的 DNS 服务器（默认 `1.1.1.1`），回答的 TTL 写 0，免得进 netd 的共享缓存。
- **出问题时**：规则在、守护程序或代理不在，名单里的应用断网，不会退回直连。开机时守护程序没起来，这次开机报错。

### 宿主这边 {#host}

- 设置存在 `mas-avd.json` 的 `instances.<i>.appProxy`。用户填 `127.0.0.1` 或 `localhost` 时记成客体看到的 `10.0.2.2`，所以代理程序只听本机也行。
- 管理器里的「使用系统代理」和命令行的 `--server auto` 会读 `ALL_PROXY`、`HTTPS_PROXY`、`HTTP_PROXY` 和 Windows 的手动代理，协议不明时去探测端口。探测先试 SOCKS5，再试 HTTP CONNECT，还可以经 SOCKS5 UDP 发一次 DNS 查询，看 UDP 通不通。
- 改了设置，下次冷启动生效。管理器用内核参数写明这次用哪一份设置，模块里的对不上就不启动，所以不会用到旧设置。更新模块要多冷启动一次，管理器自动做。

### 状态和卡片上的标记 {#status}

- 守护程序把状态写进 `state.json`：规则是否完整、代理的 TCP / UDP 是否通、名单解析出的 uid、计数。
- 管理器页面开着时，每 30 秒问一次开着的实例；实例状态或设置变了就马上问，结果推给页面。
- 卡片上猫头标记的颜色：
  - 红：下发失败、守护程序没在跑、规则挂不上、客体和宿主都连不上代理；
  - 黄：问不到状态、规则缺了正在补、最近一次经代理的连接失败但宿主能连上代理；
  - 不上色：已生效。
  - 每种颜色对应的提示和怎么办见[卡片上的猫头标记](../guide/app-proxy#mark)。
- 命令行（`modavd proxy`）、MCP（`get_app_proxy` / `set_app_proxy`）和本机 HTTP 接口最后都走管理器里同一套代码。
