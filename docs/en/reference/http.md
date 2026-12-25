# Local HTTP API

While it runs, the manager serves an HTTP API on `127.0.0.1`. The official pages and third-party interfaces both use it: creating instances, their settings, starting and shutting down, screenshots and taps, components, updates, the per-app proxy, key mapping and more. For scripts the [CLI](./cli) is easier; for AI tools use [MCP](./mcp).

- `api_version` in the response of `GET /api/info` is the version of this API.
- There are four groups. **Core** and **optional** endpoints can be relied on: within one `api_version` they are only added to, never renamed or removed. **Experimental** ones may change or go away. **Internal** ones are for the official manager only.
- Every `/api/*` request needs a login cookie, whose token the manager generates at random on each start. How a third-party interface should start the manager and get the address and the token is still being discussed in [ModAVD#808](https://github.com/ModAVD/ModAVD/issues/808).

For all endpoints, fields, error codes and how to log in, see [API.en.md](https://github.com/ModAVD/ModAVDManager/blob/main/internal/ui/API.en.md) in ModAVDManager.
