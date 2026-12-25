# 随包脚本

**改什么**：随 ModAVD 包发的脚本，在 ModAVD 仓库的 [`package/`](https://github.com/ModAVD/ModAVD/tree/main/package)。包里现在的脚本只有 `modavd-bridge.ps1` 一个，放在包的 `tools\` 里，和包里发出的文件逐字节相同：

| 文件 | 做什么 |
| --- | --- |
| `modavd-bridge.ps1` | 给一台实例装上、卸掉或核对 arm64 执行桥，见[归档：arm64 执行桥](../archive/bridge) |

下载组件、收集问题信息、复制配置信息都不是随包脚本，在管理器和命令行里。要改它们，到 [ModAVDManager](https://github.com/ModAVD/ModAVDManager) 提 PR，见[管理器和命令行](./manager)。

## 写法上的规矩

- 要在 Windows 自带的 PowerShell 5.1 上也能跑，用户机器上默认是它：
  - `.ps1` 存成 UTF-8 带 BOM；
  - `.gitattributes` 让这个目录原样保存，不做换行转换。提 PR 时请保持文件原来的换行和 BOM，仓库里的字节就是发布包里的字节。
- 不硬编码本机路径；adb 只走 ModAVD 根目录 `mas-avd.json` 里的私有端口，不碰 5037。
- 重启、关机前先 `adb shell sync`，再结束模拟器。

## 硬件

要在装好的 ModAVD 上真跑，要开一台实例；硬件要求见[分区一览和通用要求](./overview#各分区要的硬件)的表。

## 验证

在 Windows 10 / 11、不同系统语言下，用 PowerShell 5.1 跑一遍 `modavd-bridge.ps1`。

## 交付

先开 issue 说一声，再提 PR。合进来以后随下一版 Release 发出，发版说明里会写。许可证是 AGPL-3.0-or-later。

用 AI 工具协助时选什么模型，见[用 AI 工具协助](./ai#按活选模型)。
