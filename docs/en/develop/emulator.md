# The emulator itself

**What you change**: the engine and the window program on Windows. The classic engine that Android 14 uses takes no patches; see [the archive](../archive/classic-engine).

| What to change | Source repository | Branch | Patches (ModAVD repository) |
|---|---|---|---|
| The launcher and the Android-specific layer | [ModAVDGoldfish](https://github.com/ModAVD/ModAVDGoldfish) | `release/0.<N>` | `patches/engine/goldfish/` |
| The virtual machine (QEMU 11) | [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu) | `next/release/0.<N>` | `patches/engine/qemu/` |
| Graphics | [ModAVDGfxstream](https://github.com/ModAVD/ModAVDGfxstream) | `next/release/0.<N>` | `patches/engine/gfxstream/` |
| User-mode networking | [ModAVDLibslirp](https://github.com/ModAVD/ModAVDLibslirp) | `next/release/0.<N>` | `patches/engine/libslirp/` |
| The window program `fishtank.exe` | [ModAVDQemu](https://github.com/ModAVD/ModAVDQemu) | `release/0.<N>`; the exact commit is in [`manifests/window.xml`](https://github.com/ModAVD/ModAVD/blob/main/manifests/window.xml) | `patches/window/qemu/` |

For `<N>`, take the branch with the highest number. It is not always the one the repository page opens, so name it with `-b` when you clone.

## Environment

- Git for Windows, with line-ending conversion off and symbolic links and long paths on (`core.autocrlf=false`, `core.symlinks=true`, `core.longpaths=true`);
- Windows Developer Mode turned on, because Git needs to create symbolic links;
- That is enough for sending patches. To build an emulator that runs, see [Building from source](./build#next) for the tools and disk space.

For the hardware requirements (recommended and minimum), see the table in [Areas and common requirements](./overview#hardware-by-area).

## Getting the source and changing patches {#patches}

1. Open an issue first, saying what to change and why.
2. Clone the repository you want to change from the table above. For the virtual machine, for example:

   ```powershell
   git clone --depth 100 -b next/release/0.<N> https://github.com/ModAVD/ModAVDQemu.git
   ```

   To replay the patches from the AOSP base yourself, run `python scripts/checks.py patches --work <a dir that does not exist yet>` in the ModAVD repository directory. It replays every patch series and creates one repository per series. Those repositories carry the maintainer's commit identity, so change it before you commit.
3. **Set the commit identity to your own**:

   ```
   git config user.name "<your name or pseudonym>"
   git config user.email "<your GitHub noreply e-mail>"
   ```

4. Commit your changes and export them with `git format-patch -<count>`. Attach the `.patch` files to the issue, or open a PR that only adds patches to `incoming/` in the ModAVD repository: `incoming/engine/<topic>/` for the engine, `incoming/window/<topic>/` for the window program. A change to both gets one topic in each, with different names.
   - The patch is exactly what will be taken in: based on the current series, with your noreply e-mail as the author and no `Co-authored-by`. Do not put test scripts into the patch itself; put them in the PR description or in `tests/` inside the topic. CI checks these points.
   - The maintainer will say in the PR what needs to change, and you update it yourself. Once it is reviewed it is merged, and the maintainer later moves it unchanged into `patches/engine/` or `patches/window/` with your credit kept; the copy in `incoming/` is then deleted.
5. You do not need to know how to build or run regression tests. After the review, the maintainer builds and tests on their own computer.

## Verification

- After building, start an instance on a machine with WHPX and a Vulkan driver, and run real games;
- Graphics-related changes need to be checked on different GPUs. The maintainer has two computers, one with an integrated AMD GPU (Radeon 8060S) and one with a discrete NVIDIA GPU (RTX 4070 SUPER), both with AMD processors. Help is especially needed with Intel GPUs, discrete AMD GPUs and laptops with dual GPUs;
- For changes to the disk I/O path or the shutdown flow (block devices, disk writes, anything related to sync, the data disk format, guest writeback parameters), the maintainer will run the hard-kill regression.

## Upstream

General fixes may later be sent to google/gfxstream or AOSP Gerrit. Upstream requires the author to sign the Google CLA personally; you will be asked first.

For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
