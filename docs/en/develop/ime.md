# The host IME

**What you change**: the [ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) repository. It holds the headless input method in the guest, `org.modavd.ime`, which receives text typed with the Windows IME through the emulator's `modavd_ime` channel. It also holds the test APK and the channel protocol description `docs/protocol-v1.md`.

For the directory layout, the key points of the protocol and how to use the test APK, see the repository's [README](https://github.com/ModAVD/ModAVDHostIME/blob/main/README.en.md).

## Environment

- JDK: Temurin 25.0.4.1+1 (`javac --release 17`);
- Android SDK: build-tools 36.1.0 and platforms android-36 (revision 2), using aapt, aapt2, d8, zipalign and apksigner; point `ANDROID_HOME` at it;
- No Gradle. `build.ps1` runs only on Windows; the protocol self-test needs only javac and works on any system;
- To build an unsigned APK that is byte-identical to the released one, set the time zone to Central European Time (`TZ=CET-1`) when building.

For the hardware requirements (building only and verifying with an instance), see the table in [Areas and common requirements](./overview#hardware-by-area).

## Signing

- The official build is signed only by the maintainer on the maintainer's machine, and the official key never goes into CI;
- A build you make yourself uses an automatically generated development key (`out\keys\dev.p12`), and keys never go into git;
- When installed on a ModAVD instance, it is replaced by the official build unless your `versionCode` is higher; when the signatures differ, the manager uninstalls first and then installs.

## Verification

You need an emulator that has the `modavd_ime` channel. Install the test APK, drive input with the `ime` command of the emulator console, and check the result.

## Protocol

Changing the protocol means changing both the host and the guest side: the host side is in ModAVD's emulator patches. You may only add new types and not change the format of existing ones; please discuss it in an issue first.

## Versioning

Numbered separately. The tag is `v1.x.y`, and the APK's `versionName` is the same as the numeric part of the tag. When the APK's content changes, `versionCode` goes up by one.

## Signing certificate of the official APK

- Certificate SHA-256: `d18cca3c1982149349f164d28e02490b2eb694e44d56834fa02a1062eb42e823`
- Certificate subject `CN=ModAVD`, RSA 4096.
- To verify: `apksigner verify --print-certs <apk>`. The `certificate SHA-256 digest` in the output must match the value above.

## Downloading separately

The IME has its own version number and is released separately on [ModAVDHostIME Releases](https://github.com/ModAVD/ModAVDHostIME/releases).

An APK you build yourself is signed with your own key. To keep using it, its `versionCode` must be higher than the one in the release package; otherwise the manager switches back to the official version at boot.

For which model to pick when you use AI tools, see [Using AI tools](./ai#choosing-a-model-by-task).
