# Game testing and compatibility reports

## Supported games {#supported-games}

<GameIcons />

These games start and play normally on Android 17 instances. Some were tested by the maintainer and some were reported by users. How smoothly they run depends on your computer; the two tables below show what was tested.

## Games tested by the maintainer {#tested-games}

These are the games the maintainer has actually run on Android 17 instances. The main test computer has Windows 11, an AMD CPU and an NVIDIA discrete GPU, and the instances in the table were 720p at 60 Hz. A second test computer has an integrated AMD GPU. Full data for every release is in [Test results](./test-results).

| Game | Last tested | What was tested and the frame rate | Instance (cores / memory) | Resource use (median / max) |
|---|---|---|---|---|
| *Arknights* dailies | 0.63.0 | MAA ran the dailies with the Digitalis translator; median 61.7 fps (61.9 in base, 30.3 in sanity stages); low graphics quality and a 30 fps limit in the game | 4 cores / 4 GB | qemu 0.76 / 1.32 cores (with one other emulator running); private commit 5.4 / 5.6 GB; lowest guest available memory 807 MB |
| *Reverse: 1999* | 0.52.0 | Starts; dailies not run | — | — |

*Reverse: 1999* reaches its main screen after sign-in without crashing. *Arknights: Endfield* was tested on 0.58.1 with a 4-core / 6 GB instance: after sign-in the game loads and you can walk around, and it started 6 times without a crash. Combat was not tested.

With the default Digitalis translator (1.2.6), the mainland Chinese releases of *Onmyoji* (2.8.97) and *Blue Archive* (3.0.2) start without crashing: *Onmyoji* reaches the NetEase sign-in window and *Blue Archive* its sign-in box. Nothing after sign-in was tested. On a very busy computer, *Blue Archive* sometimes stops at "游戏数据初始化中" (initializing game data); starting the game again gets past it ([ModAVD#1092](https://github.com/ModAVD/ModAVD/issues/1092)).

*Honkai: Star Rail* and *Ruyuan* have not been tested on Android 17 yet. Reports are welcome; see below for how. The Android 14 results of *Honkai: Star Rail*, *Onmyoji* and *Ruyuan* are in [Old test results](../archive/test-results#tested-games).

## Games reported by users {#reported-games}

Users ran these on their own computers and reported the results. The maintainer has not retested them.

| Game | ModAVD | Result | Computer | Instance (cores / memory) | Source |
|---|---|---|---|---|---|
| *Azur Lane* 9.8.3 | 0.59.0, Android 17 | Playable: automated with AzurPilot | Windows 10 22H2, Intel Core i7-5960X, 64 GB RAM, NVIDIA TITAN V | 6 cores / 6 GB | [ModAVD#889](https://github.com/ModAVD/ModAVD/issues/889) |
| *Houkai Gakuen 2* 13.5.8 | 0.59.0, Android 17 | Playable: manual play and the in-game auto-run both work | Windows 10 22H2, Intel Core i7-5960X, 64 GB RAM, NVIDIA TITAN V | 6 cores / 6 GB; the reporter noted "9G used" | [ModAVD#891](https://github.com/ModAVD/ModAVD/issues/891) |

For the fewest cores and least memory each game runs on, as reported by players, see [Lowest settings per game](../guide/players). You can add yours on the page without opening an issue.

## The easiest way to help

Install on your own computer by following [Installation](../guide/install), create an instance, install the game you want to test and play it for a while (if you use AUTO-MAS, run one round of daily tasks in it), and then:

1. Click **Copy configuration info** under **Problem reports** in the manager, or run `tools\modavd.exe report-config`;
2. Open an issue in the ModAVD repository with the [Issue in English](https://github.com/ModAVD/ModAVD/issues/new?template=04-english.yml) form, choose **Game or app compatibility** and paste it under **Configuration info**;
3. In the description, say what you tried and how well it ran.

These configurations are missing most: Intel CPU, Intel GPU, AMD discrete GPU, laptops with dual GPUs, Windows 10, and 16 GB of RAM. For compatibility reports, low-end machines are in fact the most wanted. As long as you meet the [requirements](../guide/#requirements), you are welcome to test. The frame rate is strongly affected by other emulators open at the same time.

<a id="hardware"></a>For the hardware requirements when you run game tests yourself, see the table in [Areas and common requirements](./overview#hardware-by-area).

<a id="the-maintainer-s-pre-release-regression-tests"></a>To see how the maintainer's pre-release regression is run and what the results are, see [Test results](./test-results).

<a id="suggested-models"></a>For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
