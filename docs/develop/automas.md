# AUTO-MAS 对接

**改什么**：[AUTO-MAS](https://github.com/AUTO-MAS-Project/AUTO-MAS) 里管理 ModAVD 实例的部分：建实例、开关机、改设置、检查组件、更新整包。正式版（5.9）的代码在 AUTO-MAS 主仓库，测试版（5.10）起在插件仓库 [auto-mas-plugin-game-modavd](https://github.com/AUTO-MAS-Project/auto-mas-plugin-game-modavd)。两边都调用 `modavd` 命令行。改动提到对应的仓库，合不合由 AUTO-MAS 的维护者定。用户怎么添加见[接入自动化工具](../guide/automation#auto-mas)。

## 环境

按 AUTO-MAS 仓库自己的开发规范（Python 环境、前端生成物、测试要求）。

## 硬件

另加 AUTO-MAS 自己的开发环境。要开实例，最好再装一个游戏实跑。硬件要求见[分区一览和通用要求](./overview#各分区要的硬件)的表。

## 对接要点

- 带 `--json` 时，stdout 是一行 JSON，日志在 stderr，两个要分开收；
- 成没成、错在哪，看 `error.code`；
- `create` 建完会先开机做首次初始化（装 KernelSU 模块和转译层），再关机。一般只开一次机，少数情况中间多冷启动一次（见[新建时的那次开机](./boot#create)），时限要放宽，管理器自己的上限是 20 分钟；
- 安卓已开好但 adb 连不上时，`start` 约 30 秒后返回 `timeout`，`error.details.reason` 是 `adb_unavailable`。实例继续运行，不要当成没开起来去强杀。`/data` 不加密、开着 KernelSU 和 `next_control` 的实例（新建的默认就是）才会这样报；
- 这时 `status`、`info`、`list` 里仍是 `online`，另带 `adb_unavailable: true`。`shell`、`install`、`launch` 这些走 adb 的命令会失败，要恢复连接，先正常关机再开机；
- 关机走 `modavd stop`，它先 sync 再关；
- adb 只走根目录的私有 server，不碰 5037。

命令和机读输出的格式见管理器的[命令行说明](https://github.com/ModAVD/ModAVDManager/blob/main/docs/zh/cli.md)。

用 AI 工具协助时选什么模型，见[用 AI 工具协助](./ai#按活选模型)。
