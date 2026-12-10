# Game testing and compatibility reports

## The easiest way to help

Install on your own computer by following [Installation](../guide/install), create an instance, install the game you want to test and play it for a while (if you use AUTO-MAS, run one round of daily tasks in it), and then:

1. Click **Copy configuration info** under **Problem reports** in the manager, or run `tools\modavd.exe report-config`;
2. Open an issue in the [ModAVD repository](https://github.com/ModAVD/ModAVD/issues), paste it, and fill in the last two lines;
3. Add one sentence on whether it runs.

These configurations are missing most: Intel CPU, AMD or Intel GPU, laptops with dual GPUs, Windows 10, and 16 GB of RAM. For compatibility reports, low-end machines are in fact the most wanted. As long as you meet the [requirements](../guide/#requirements), you are welcome to test.

## Hardware

When you run game tests yourself:

| | Recommended | Minimum |
|---|---|---|
| CPU | 8 cores, 16 threads | 4 cores, 8 threads |
| RAM | 32 GB | 16 GB |
| Free disk space | 30–80 GB per game | Same |

What each game's instance looks like in practice on the maintainer's machine:

| Game | RAM of the test instance | Disk used by the instance |
|---|---|---|
| *Onmyoji* | 6 GB | 26 GB |
| *Arknights* | 4 GB | 38 GB |
| *Arknights: Endfield* | 8 GB | 56 GB |
| *Reverse: 1999* | 6 GB | 67 GB |
| *Honkai: Star Rail* | 6 GB | 77 GB |

The frame rate is strongly affected by other emulators open at the same time.

## Rules

- Do not pull gacha, buy anything or use stamina items;
- Operate in the game with scripts only;
- Stop when the game shows an update prompt;
- Use a test account, and run sync before shutting down the emulator.

To see how the maintainer's pre-release regression is run and what the results are, see [Test results](./test-results).

## Suggested models

Sonnet 5.5 or GPT-6.1 Terra to run tests and read logs; Haiku 5.5 or GPT-6 Luna to tidy up logs and sum up numbers.
