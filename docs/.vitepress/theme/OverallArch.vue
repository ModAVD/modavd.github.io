<script setup lang="ts">
import { computed } from 'vue'

// 「整体架构」页开头的总图：谁在用、管理器的三个入口、引擎的几个进程、客体。
// 画的是 Windows 上的新引擎（Android 17 实例）。
const props = defineProps<{ lang?: 'zh' | 'en' }>()

const t = computed(() =>
  props.lang === 'en'
    ? {
        title: 'ModAVD on Windows: who uses it, the manager, the engine and the guest',
        desc: 'People and tools go through the manager window, the CLI or the MCP server to a shared core, which starts the engine processes; the engine runs the guest Android.',
        users: ['You', 'AUTO-MAS, scripts', 'AI assistants', 'MAA and the like'],
        mgrZone: 'Manager: ModAVDManager',
        entries: [['ModAVD.exe', 'manager window'], ['tools\\modavd.exe', 'CLI'], ['modavd mcp', 'MCP server over stdio']],
        core: 'Shared core: emu.Manager',
        engZone: 'Engine: built by ModAVD',
        engine: [['fishtank.exe', 'window, key mapping'], ['emulator.exe', 'launcher'], ['QEMU 11', 'the VM, on WHPX']],
        capture: ['Capture library', 'reads shared memory'],
        guest: ['Guest: Android 17 (Google Play image)', 'managed over the private adb, the emulator console and a guest channel without adb'],
      }
    : {
        title: 'Windows 上的 ModAVD：谁在用、管理器、引擎和客体',
        desc: '人和工具经管理器窗口、命令行或 MCP 服务到共用的核心，核心拉起引擎的进程，引擎里跑着客体安卓。',
        users: ['用户', 'AUTO-MAS、脚本', 'AI 助手', 'MAA 等自动化工具'],
        mgrZone: '管理器：ModAVDManager',
        entries: [['ModAVD.exe', '管理器窗口'], ['tools\\modavd.exe', '命令行'], ['modavd mcp', 'MCP 服务，走 stdio']],
        core: '共用的核心：emu.Manager',
        engZone: '引擎：ModAVD 自编',
        engine: [['fishtank.exe', '窗口、按键映射'], ['emulator.exe', '启动器'], ['QEMU 11', '虚拟机，用 WHPX']],
        capture: ['截图库', '读截图共享内存'],
        guest: ['客体：Android 17（Google Play 镜像）', '管理器经私有 adb、模拟器控制台和不经 adb 的客体通道管理它'],
      },
)
const cols = [36, 202, 368, 534]
</script>

<template>
  <div class="oa">
    <svg viewBox="0 0 716 492" role="img" class="oa-svg">
      <title>{{ t.title }}</title>
      <desc>{{ t.desc }}</desc>
      <defs>
        <marker id="oa-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1 L9 5 L1 9" class="oa-head" />
        </marker>
      </defs>

      <g v-for="(u, i) in t.users" :key="'u' + i" class="ext">
        <rect :x="cols[i]" y="28" width="146" height="44" rx="8" />
        <text class="oa-t" :x="cols[i] + 73" y="50">{{ u }}</text>
      </g>
      <line v-for="i in 3" :key="'ua' + i" class="oa-line" :x1="cols[i - 1] + 73" y1="74" :x2="cols[i - 1] + 73" y2="123" marker-end="url(#oa-arrow)" />
      <line class="oa-line" x1="607" y1="74" x2="607" y2="317" marker-end="url(#oa-arrow)" />

      <rect class="oa-zone" x="24" y="96" width="502" height="164" rx="12" />
      <text class="oa-zt" x="38" y="112">{{ t.mgrZone }}</text>
      <g v-for="(e, i) in t.entries" :key="'e' + i" class="ours">
        <rect :x="cols[i]" y="126" width="146" height="56" rx="8" />
        <text class="oa-t" :x="cols[i] + 73" y="148">{{ e[0] }}</text>
        <text class="oa-s" :x="cols[i] + 73" y="167">{{ e[1] }}</text>
      </g>
      <line v-for="i in 3" :key="'ea' + i" class="oa-line" :x1="cols[i - 1] + 73" y1="184" :x2="cols[i - 1] + 73" y2="199" marker-end="url(#oa-arrow)" />
      <g class="ours">
        <rect x="36" y="202" width="478" height="44" rx="8" />
        <text class="oa-t" x="275" y="224">{{ t.core }}</text>
      </g>
      <line class="oa-line" x1="109" y1="248" x2="109" y2="317" marker-end="url(#oa-arrow)" />
      <line class="oa-line" x1="275" y1="248" x2="275" y2="317" marker-end="url(#oa-arrow)" />

      <rect class="oa-zone" x="24" y="286" width="502" height="114" rx="12" />
      <text class="oa-zt" x="38" y="302">{{ t.engZone }}</text>
      <g v-for="(e, i) in t.engine" :key="'g' + i" class="ours">
        <rect :x="cols[i]" y="320" width="146" height="56" rx="8" />
        <text class="oa-t" :x="cols[i] + 73" y="342">{{ e[0] }}</text>
        <text class="oa-s" :x="cols[i] + 73" y="361">{{ e[1] }}</text>
      </g>
      <line class="oa-line" x1="350" y1="348" x2="365" y2="348" marker-end="url(#oa-arrow)" />
      <path class="oa-line" d="M109 379 V389 H441 V379" marker-start="url(#oa-arrow)" marker-end="url(#oa-arrow)" />
      <g class="ours">
        <rect x="534" y="320" width="146" height="56" rx="8" />
        <text class="oa-t" x="607" y="342">{{ t.capture[0] }}</text>
        <text class="oa-s" x="607" y="361">{{ t.capture[1] }}</text>
      </g>
      <line class="oa-line" x1="516" y1="348" x2="531" y2="348" marker-end="url(#oa-arrow)" />
      <line class="oa-line" x1="482" y1="379" x2="482" y2="421" marker-start="url(#oa-arrow)" marker-end="url(#oa-arrow)" />

      <g class="ext">
        <rect x="36" y="424" width="644" height="56" rx="8" />
        <text class="oa-t" x="358" y="446">{{ t.guest[0] }}</text>
        <text class="oa-s" x="358" y="465">{{ t.guest[1] }}</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.oa { margin: 16px 0 24px; }
.oa-svg { display: block; width: 100%; height: auto; }
.oa-zone { fill: none; stroke: var(--vp-c-divider); stroke-width: 1; stroke-dasharray: 5 4; }
.oa-zt { font-size: 13px; font-weight: 600; fill: var(--vp-c-text-2); dominant-baseline: central; }
.oa-t { font-size: 14px; font-weight: 600; fill: var(--vp-c-text-1); text-anchor: middle; dominant-baseline: central; }
.oa-s { font-size: 12px; fill: var(--vp-c-text-2); text-anchor: middle; dominant-baseline: central; }
.ours rect { fill: var(--vp-c-brand-soft); stroke: var(--vp-c-brand-1); stroke-width: 1; }
.ext rect { fill: var(--vp-c-bg-soft); stroke: var(--vp-c-text-3); stroke-width: 1; stroke-dasharray: 4 3; }
.oa-line { stroke: var(--vp-c-text-3); stroke-width: 1.2; fill: none; }
.oa-head { fill: none; stroke: var(--vp-c-text-3); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
</style>
