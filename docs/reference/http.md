# 本机 HTTP 接口

管理器会在本机提供一个 HTTP 接口，只听 `127.0.0.1`。这些接口要管理器每次启动时随机生成的登录 cookie，还会核对请求的 Host 和 Origin（见 [internal/ui/http.go](https://github.com/ModAVD/ModAVDManager/blob/main/internal/ui/http.go)）：它们只给管理器自己的页面用，不是稳定的对外接口，以后可能改。脚本请用[命令行](./cli)，AI 工具用 [MCP](./mcp)。

[按应用走代理](../guide/app-proxy)用到下面这些接口：

| 接口 | 做什么 |
|---|---|
| `GET` / `PUT /api/instances/{i}/proxy` | 读、改一台实例的设置；读的时候附上实例里的状态和标记 |
| `GET /api/instances/{i}/packages` | 列出实例里装了的第三方应用和 Google Play 服务（实例要开着） |
| `GET /api/proxy/suggest` | 这台电脑的代理设置，换成实例里看到的地址 |
| `POST /api/proxy/probe` | 在这台电脑上探测一个代理地址 |
| 事件 `proxy` | 各实例的标记有变化时推送 |

字段、错误码和登录方式见 [API.md](https://github.com/ModAVD/ModAVDManager/blob/main/internal/ui/API.md)。

