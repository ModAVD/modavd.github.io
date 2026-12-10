# Local HTTP API

The manager provides an HTTP API on the local machine; for now all its endpoints serve the [per-app proxy](../components/app-proxy).

The manager page uses a local HTTP API that listens only on `127.0.0.1`:

| Endpoint | What it does |
|---|---|
| `GET` / `PUT /api/instances/{i}/proxy` | Read or change one instance's setting; reading also gives the state in the instance and the mark |
| `GET /api/instances/{i}/packages` | List the third-party apps and Google Play services installed in the instance (it must be running) |
| `GET /api/proxy/suggest` | This computer's proxy setting, as the instance sees the address |
| `POST /api/proxy/probe` | Probe a proxy address from this computer |
| Event `proxy` | Sent when an instance's mark changes |

For the fields, error codes and how to log in, see [API.md](https://github.com/ModAVD/ModAVDManager/blob/main/internal/ui/API.md) (in Chinese).

