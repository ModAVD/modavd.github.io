# AUTO-MAS integration

**What to change**: the part of [AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) that manages ModAVD instances (creating instances, start and stop, updating the package). It is planned to change from AUTO-MAS's own Python implementation to calling the `modavd` CLI. The change goes to the AUTO-MAS repository, and AUTO-MAS's maintainers decide whether to accept it.

## Environment

Follow AUTO-MAS's own development guidelines (Python environment, generated frontend files, test requirements).

## Hardware

In addition to AUTO-MAS's own development environment. If you need to start instances, it is best to also install a game for real runs. For the hardware requirements, see the table in [Areas and common requirements](./overview#hardware-by-area).

## Integration points

- stdout is a single line of JSON and the log goes to stderr; collect the two separately;
- go by `error.code`;
- the first boot installs the execution bridge and restarts one or two more times, so allow a longer time limit;
- shut down with `modavd stop`, which syncs first and then stops;
- adb uses only the root folder's private server and never touches 5037.

The contract for the commands and the machine-readable output is in [the ModAVDManager README](https://github.com/ModAVD/ModAVDManager/blob/main/README.en.md#command-line).

For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
