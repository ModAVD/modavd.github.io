# 本机 HTTP 接口

管理器运行时在 `127.0.0.1` 上提供一套 HTTP 接口，官方页面和第三方界面都用它：实例的新建、设置、开关机、截图和点击，组件、更新、按应用代理、按键映射等。写脚本用[命令行](./cli)更省事，AI 工具用 [MCP](./mcp)。

- `GET /api/info` 返回里的 `api_version` 是这套接口的版本。
- 接口分四类：**核心**和**可选**的可以依赖，同一个 `api_version` 里只增加、不改名也不删；**实验**的可能改或删；**内部**的只给官方管理器用。
- 所有 `/api/*` 都要带登录 cookie，令牌在管理器每次启动时随机生成。第三方界面怎么启动管理器、取得地址和令牌还在商量，见 [ModAVD#808](https://github.com/ModAVD/ModAVD/issues/808)。

全部接口、字段、错误码和登录方式见 ModAVDManager 的 [API.md](https://github.com/ModAVD/ModAVDManager/blob/main/internal/ui/API.md)。
