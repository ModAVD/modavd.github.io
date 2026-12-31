# AUTO-MAS integration

**What to change**: the part of [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) that manages ModAVD instances: creating instances, start and stop, settings, checking components and updating the package. For the stable version (5.9) the code is in the main AUTO-MAS repository; from the test version (5.10) on it is in the plugin repository [auto-mas-plugin-game-modavd](https://github.com/AUTO-MAS-Project/auto-mas-plugin-game-modavd). Both call the `modavd` CLI. The change goes to the repository concerned, and AUTO-MAS's maintainers decide whether to accept it. How users add ModAVD is in [Connecting automation tools](../guide/automation#auto-mas).

## Environment

Follow AUTO-MAS's own development guidelines (Python environment, generated frontend files, test requirements).

## Hardware

In addition to AUTO-MAS's own development environment. If you need to start instances, it is best to also install a game for real runs. For the hardware requirements, see the table in [Areas and common requirements](./overview#hardware-by-area).

## Integration points

- with `--json`, stdout is a single line of JSON and the log goes to stderr; collect the two separately;
- read `error.code` to see whether a command worked and what went wrong;
- after creating an instance, `create` boots it for the first-time setup (installing the KernelSU module and the translator) and then shuts it down. This normally takes one boot; in some cases there is one more cold boot in between (see [The start when creating](./boot#create)), so allow a longer time limit. The manager's own limit is 20 minutes;
- when Android has booted but adb cannot connect, `start` returns `timeout` after about 30 seconds, and `error.details.reason` is `adb_unavailable`. The instance keeps running, so do not treat it as a failed start and force-kill it. Only instances with an unencrypted `/data` and with KernelSU and `next_control` on report this; new instances are set up that way by default;
- meanwhile `status`, `info` and `list` still say `online`, with `adb_unavailable: true` next to it. Commands that go through adb, such as `shell`, `install` and `launch`, fail; to get the connection back, shut down normally and start again;
- shut down with `modavd stop`, which syncs first and then stops;
- adb uses only the root folder's private server and never touches 5037.

The commands and the format of the machine-readable output are in the manager's [command line guide](https://github.com/ModAVD/ModAVDManager/blob/main/docs/en/cli.md).

For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
