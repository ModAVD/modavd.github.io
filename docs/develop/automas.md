# AUTO-MAS 对接

**改什么**：[AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) 里管理 ModAVD 实例的部分：建实例、开关机、改设置、检查组件、更新整包。正式版（5.9）的代码在 AUTO-MAS 主仓库，测试版（5.10）起在插件仓库 [auto-mas-plugin-game-modavd](https://github.com/AUTO-MAS-Project/auto-mas-plugin-game-modavd)。两边都调用 `modavd` 命令行。改动提到对应的仓库，合不合由 AUTO-MAS 的维护者定。用户怎么添加见[接入自动化工具](../guide/automation#auto-mas)。

## 环境

按 AUTO-MAS 仓库自己的开发规范（Python 环境、前端生成物、测试要求）。

## 硬件

另加 AUTO-MAS 自己的开发环境。要开实例，最好再装一个游戏实跑。硬件要求见[分区一览和通用要求](./overview#各分区要的硬件)的表。

## 对接要点

- 带 `--json` 时，stdout 是一行 JSON，日志在 stderr，两个要分开收；
- 成没成、错在哪，看 `error.code`；
- `create` 建完会先开机做首次初始化（装 KernelSU 模块和转译层），中间多冷启动一次，再关机，一般要几分钟，时限要放宽；
- 关机走 `modavd stop`，它先 sync 再关；
- adb 只走根目录的私有 server，不碰 5037。

命令和机读输出的格式见管理器的[命令行说明](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/cli.md)。

用 AI 工具协助时选什么模型，见[用 AI 工具协助](./ai#按活选模型)。
