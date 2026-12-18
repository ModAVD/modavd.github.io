# 宿主输入法

**改什么**：[ModAVDHostIME](https://github.com/ModAVD/ModAVDHostIME) 仓库。客体里的无界面输入法 `org.modavd.ime`，经模拟器的 `modavd_ime` 通道，接收 Windows 输入法打出的文字；还有测试 APK 和通道协议说明 `docs/protocol-v1.md`。

目录结构、协议要点、测试 APK 的用法见仓库的 [README](https://github.com/ModAVD/ModAVDHostIME#readme)。

## 环境

- JDK：Temurin 25.0.4.1+1（`javac --release 17`）；
- Android SDK：build-tools 36.1.0、platforms android-36（修订 2），用到 aapt、aapt2、d8、zipalign、apksigner；用 `ANDROID_HOME` 指过去；
- 不用 Gradle。`build.ps1` 只能在 Windows 上跑；协议自测只要 javac，任何系统都行；
- 想编出和发布版逐字节相同的未签名 APK，编译时把时区设成中欧时间（`TZ=CET-1`）。

硬件要求（只编译和开实例验证两档）见[分区一览和通用要求](./overview#各分区要的硬件)的表。

## 签名

- 正式 APK 由 main 上的发版流程在受限的 `release-signing` 环境里签名；桌面在自己的仓库也用同样的 CI 签名方式；
- 自己编的版本会用自动生成的开发密钥（`out\keys\dev.p12`），密钥绝不进 git；
- 装到 ModAVD 实例上会被换回官方版，除非你的 `versionCode` 更高；签名不同时管理器会先卸再装。

## 验证

需要带 `modavd_ime` 通道的模拟器，装上测试 APK，用模拟器控制台的 `ime` 命令驱动输入，核对结果。

## 协议

改协议要宿主、客体两边一起改：宿主侧在 ModAVD 的模拟器补丁里。只能加新类型、不改已有类型的格式，请先在 issue 里讨论。

## 版本

输入法独立编号。`vX.Y.Z` 标签的数字部分与 APK 版本名一致，`versionCode = 主版本 × 10000 + 次版本 × 100 + 修订版本`（例如 1.1.0 对应 10100）。

## 官方 APK 的签名证书

- 证书 SHA-256：`d18cca3c1982149349f164d28e02490b2eb694e44d56834fa02a1062eb42e823`
- 证书主体 `CN=ModAVD`，RSA 4096。
- 核对：`apksigner verify --print-certs <apk>`，输出里的 `certificate SHA-256 digest` 要和上面的值一致。

## 单独下载

输入法有自己的版本号，在 [ModAVDHostIME 的 Releases](https://github.com/ModAVD/ModAVDHostIME/releases) 单独发布。

自己编的 APK 用你自己的密钥签名，要一直用它的话 `versionCode` 要比发布包里的高，否则管理器开机时会换回官方版本。

用 AI 工具协助时选什么模型，见[用 AI 工具协助](./ai#按活选模型)。
