# The host IME

**What you change**: the [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) repository, written in Java. It is the input method without an interface in the guest, `org.modavd.ime`, which hands text typed with the Windows IME to Android's text fields.

- **The channel**: the input method listens on the abstract local socket `modavd_ime`, and the window program connects to it through the instance's private adb; see [Graphics and screenshots](./graphics#ime). Android 14 instances use a pipe in the emulator; see [the archive](../archive/classic-engine#graphics).
- **The protocol**: [docs/protocol-v1.en.md](https://github.com/ModAVD/ModAVDHostIME/blob/main/docs/protocol-v1.en.md). A protocol change has to be made on the host and in the guest together. The host side is in three places: the window program in `patches/window/` of ModAVD, the manager in `internal/emu/guestime/` of ModAVDManager (Phone access and the enlarged preview type text through it), and the capture library in `src/ime.c` of ModAVDExtras (automation tools type text through it). Only add new frame types, do not change the format of existing ones, and open an issue first.
- <a id="downloading-separately"></a><a id="signing-certificate-of-the-official-apk"></a>**Downloads**: every version is on [Releases](https://github.com/ModAVD/ModAVDHostIME/releases).
- **Building, the signing certificate, versions, the test APK**: see the repository's [README](https://github.com/ModAVD/ModAVDHostIME/blob/main/README.en.md).

## Verification

Start the instance without a window, using `tools\modavd.exe start <number>`: the input method accepts only one connection at a time, and the window program holds it as long as there is a window. Install the test APK and run `adb -P <port> -s <device> shell am start -n org.modavd.ime.testapp/.MainActivity --es focus text` to put the focus in the text field. Then:

1. Forward a port with the instance's private adb: `adb -P <port> -s <device> forward tcp:0 localabstract:modavd_ime`, and note the port it prints;
2. In the repository, run `python scripts/ime_socket_probe.py <printed port> --preedit ni --commit 你`, then check the text in the field with `adb -P <port> -s <device> logcat -d -s ImeTest` (Chinese characters show as `\uXXXX`; 你 is `\u4f60`);
3. Open the emulator window and type once with the Windows IME.

An APK you build yourself is signed with your own key. The manager replaces it with the official version at boot unless its `versionCode` is higher.

For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
