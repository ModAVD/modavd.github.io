# Game testing and compatibility reports

## Tested games {#tested-games}

These are the games the maintainer has actually run on Android 17 instances, on a Windows 11 computer with an AMD CPU and an NVIDIA discrete GPU. The instances were 720p at 60 Hz. Full data for every release is in [Test results](./test-results).

| Game | Last tested | What was tested and the frame rate | Instance (memory / cores) | Resource use (median / max) |
|---|---|---|---|---|
| *Arknights* dailies | 0.60.0 | MAA ran the dailies with the Digitalis translator; median 61.0 fps (61.8 in base, 30.4 in sanity stages); the in-game graphics quality and frame-rate limit were not checked this time | 4 GB / 4 cores | qemu 0.59 / 1.07 cores; private commit 5.4 / 5.7 GB; lowest guest available memory 804 MB |
| *Reverse: 1999* | 0.52.0 | Starts; dailies not run | — | — |

*Arknights: Endfield* starts and reaches the agreement page, but has not been tested after sign-in. *Honkai: Star Rail*, *Onmyoji* and *Ruyuan* have not been tested on Android 17 yet. Reports are welcome; see below for how. Their Android 14 results are in [Old test results](../archive/test-results#tested-games).

## Games reported by users {#reported-games}

Users ran these on their own computers and reported the results. The maintainer has not retested them.

| Game | ModAVD | Result | Computer | Instance (memory / cores) | Source |
|---|---|---|---|---|---|
| *Houkai Gakuen 2* 13.5.8 | 0.59.0, Android 17 | Playable: manual play and the in-game auto-run both work | Windows 10 22H2, Intel Core i7-5960X, 64 GB RAM, NVIDIA TITAN V | 6 GB / 6 cores; the reporter noted "9G used" | [ModAVD#891](https://github.com/ModAVD/ModAVD/issues/891) |

## The easiest way to help

Install on your own computer by following [Installation](../guide/install), create an instance, install the game you want to test and play it for a while (if you use AUTO-MAS, run one round of daily tasks in it), and then:

1. Click **Copy configuration info** under **Problem reports** in the manager, or run `tools\modavd.exe report-config`;
2. Open an issue in the ModAVD repository with the [Issue in English](https://github.com/ModAVD/ModAVD/issues/new?template=04-english.yml) form, choose **Game or app compatibility** and paste it under **Configuration info**;
3. In the description, say what you tried and how well it ran.

These configurations are missing most: Intel CPU, AMD or Intel GPU, laptops with dual GPUs, Windows 10, and 16 GB of RAM. For compatibility reports, low-end machines are in fact the most wanted. As long as you meet the [requirements](../guide/#requirements), you are welcome to test. The frame rate is strongly affected by other emulators open at the same time.

<a id="hardware"></a>For the hardware requirements when you run game tests yourself, see the table in [Areas and common requirements](./overview#hardware-by-area).

<a id="the-maintainer-s-pre-release-regression-tests"></a>To see how the maintainer's pre-release regression is run and what the results are, see [Test results](./test-results).

<a id="suggested-models"></a>For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
