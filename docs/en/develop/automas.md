# AUTO-MAS integration

**What to change**: the part of [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) that manages ModAVD instances (creating instances, start and stop, updating the package). It is planned to change from AUTO-MAS's own Python implementation to calling the `modavd` CLI. The change goes to the AUTO-MAS repository, and AUTO-MAS's maintainers decide whether to accept it.

## Environment

Follow AUTO-MAS's own development guidelines (Python environment, generated frontend files, test requirements).

## Hardware

In addition to AUTO-MAS's own development environment. If you need to start instances, it is best to also install a game for real runs. For the hardware requirements, see the table in [Areas and common requirements](./overview#hardware-by-area).

## Integration points

- stdout is a single line of JSON and the log goes to stderr; collect the two separately;
- read `error.code` to see whether a command worked and what went wrong;
- the first boot of an instance installs the KernelSU module and the translator and takes one more cold boot, so allow a longer time limit;
- shut down with `modavd stop`, which syncs first and then stops;
- adb uses only the root folder's private server and never touches 5037.

The commands and the format of the machine-readable output are in the manager's [command line guide](https://github.com/ModAVD/ModAVDManager/blob/main/docs/en/cli.md).

For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
