# The host IME

**What you change**: the [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) repository, written in Java. It is the input method without an interface in the guest, `org.modavd.ime`, which hands text typed with the Windows IME to Android's text fields.

- **The channel**: the input method listens on the abstract local socket `modavd_ime`, and the window program connects to it through the instance's private adb; see [Graphics and screenshots](./graphics#ime). Android 14 instances use a pipe in the emulator; see [the archive](../archive/classic-engine#graphics).
- **The protocol**: [docs/protocol-v1.en.md](https://github.com/ModAVD/ModAVDHostIME/blob/main/docs/protocol-v1.en.md). A protocol change has to be made on the host and in the guest together; the host side is in `patches/window/` of ModAVD. Only add new frame types, do not change the format of existing ones, and open an issue first.
- <a id="downloading-separately"></a><a id="signing-certificate-of-the-official-apk"></a>**Downloads**: every version is on [Releases](https://github.com/ModAVD/ModAVDHostIME/releases).
- **Building, the signing certificate, versions, the test APK**: see the repository's [README](https://github.com/ModAVD/ModAVDHostIME/blob/main/README.en.md).

## Verification

Install the test APK on an instance and tap into the text field. Then:

1. Forward a port with the instance's private adb: `adb -P <port> -s <device> forward tcp:0 localabstract:modavd_ime`, and note the port it prints;
2. In the repository, run `python scripts/ime_socket_probe.py <printed port> --preedit ni --commit 你` and check the text that appears in the field;
3. Type once with the Windows IME in an instance that has a window.

An APK you build yourself is signed with your own key. The manager replaces it with the official version at boot unless its `versionCode` is higher.

For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
