<script setup lang="ts">
import { computed, ref } from 'vue'

// 「各平台的引擎和客体」页的分层图：同一张图，按平台换每个框的内容。
// 实色框是 ModAVD 自编或打了补丁的，虚线框是原样拿来用的。
const props = defineProps<{ lang?: 'zh' | 'en' }>()
const en = computed(() => props.lang === 'en')

type Kind = 'ours' | 'stock'
type Box = [title: string, sub: string, kind: Kind]
interface Platform {
  id: string
  name: string
  host: string
  lch: Box
  win: Box
  winSeparate: boolean
  hv: Box
  vm: string
  vio: Box
  gfx: Box
  guest: string
  krn: Box
  gdrv: Box
  ksu: Box | null
  sys: Box
  app: Box
  status: string
}

const zh: Platform[] = [
  {
    id: 'win', name: 'Windows x64', host: '宿主：Windows x64',
    lch: ['emulator.exe', '启动器，goldfish 自编', 'ours'],
    win: ['fishtank.exe', '单独的窗口程序，自编', 'ours'], winSeparate: true,
    hv: ['WHPX', '系统自带的虚拟化', 'stock'],
    vm: 'qemu-system-x86_64.exe：QEMU 11，自编',
    vio: ['virtio 虚拟硬件', '磁盘、网卡、输入、气球', 'ours'],
    gfx: ['gfxstream 宿主端', '绘制指令交给宿主显卡', 'ours'],
    guest: '客体：Android 17，Google Play 镜像，x86_64',
    krn: ['内核和 virtio 驱动', '镜像自带，不改', 'stock'],
    gdrv: ['显卡驱动客体端', '打包绘制指令', 'stock'],
    ksu: ['KernelSU 模块', '开机时按实例装入', 'ours'],
    sys: ['安卓系统', '镜像原样，文件不改', 'stock'],
    app: ['应用和游戏', 'ARM64 经镜像自带的转译层', 'stock'],
    status: '正式发布。新建实例只有 Android 17。',
  },
  {
    id: 'linux', name: 'Linux x64', host: '宿主：Linux x64',
    lch: ['emulator', '官方 SDK 的启动器', 'stock'],
    win: ['模拟器自带的窗口', '在 QEMU 进程里', 'stock'], winSeparate: false,
    hv: ['KVM', '内核自带的虚拟化', 'stock'],
    vm: 'qemu-system-x86_64：官方经典引擎，QEMU 2.12',
    vio: ['virtio 虚拟硬件', '磁盘、网卡、输入、气球', 'stock'],
    gfx: ['gfxstream 宿主端', '绘制指令交给宿主显卡', 'stock'],
    guest: '客体：Android 17，Google Play 镜像，x86_64',
    krn: ['内核和 virtio 驱动', '镜像自带，不改', 'stock'],
    gdrv: ['显卡驱动客体端', '打包绘制指令', 'stock'],
    ksu: null,
    sys: ['安卓系统', '镜像原样，文件不改', 'stock'],
    app: ['应用和游戏', 'ARM64 经镜像自带的转译层', 'stock'],
    status: '实验性：管理器的 main 已支持，还没有整包。',
  },
  {
    id: 'mac', name: 'macOS（Apple Silicon）', host: '宿主：macOS，Apple Silicon',
    lch: ['emulator', '官方 SDK 的启动器', 'stock'],
    win: ['模拟器自带的窗口', '在 QEMU 进程里', 'stock'], winSeparate: false,
    hv: ['HVF', 'Hypervisor.framework', 'stock'],
    vm: 'qemu-system-aarch64：官方经典引擎，自编的在做',
    vio: ['virtio 虚拟硬件', '磁盘、网卡、输入', 'stock'],
    gfx: ['gfxstream 宿主端', '绘制指令交给宿主显卡', 'stock'],
    guest: '客体：Android 15，Google APIs 镜像，arm64',
    krn: ['内核和 virtio 驱动', '镜像自带，不改', 'stock'],
    gdrv: ['显卡驱动客体端', '打包绘制指令', 'stock'],
    ksu: null,
    sys: ['安卓系统', '镜像原样，文件不改', 'stock'],
    app: ['应用和游戏', 'ARM64 代码直接运行', 'stock'],
    status: '还没发过包；自编的核心在做，也还没有 Android 17。',
  },
]

const enData: Platform[] = [
  {
    id: 'win', name: 'Windows x64', host: 'Host: Windows x64',
    lch: ['emulator.exe', 'goldfish launcher, own build', 'ours'],
    win: ['fishtank.exe', 'separate window, own build', 'ours'], winSeparate: true,
    hv: ['WHPX', 'built into Windows', 'stock'],
    vm: 'qemu-system-x86_64.exe: QEMU 11, own build',
    vio: ['virtio hardware', 'disk, network, input, balloon', 'ours'],
    gfx: ['gfxstream host side', 'draws on the host GPU', 'ours'],
    guest: 'Guest: Android 17, Google Play image, x86_64',
    krn: ['Kernel, virtio drivers', 'from the image, unmodified', 'stock'],
    gdrv: ['Guest GPU driver', 'packs drawing commands', 'stock'],
    ksu: ['KernelSU module', 'loaded per instance', 'ours'],
    sys: ['Android system', 'the image as it comes, files unmodified', 'stock'],
    app: ['Apps and games', 'ARM64 via image translator', 'stock'],
    status: 'Released. New instances are Android 17 only.',
  },
  {
    id: 'linux', name: 'Linux x64', host: 'Host: Linux x64',
    lch: ['emulator', 'official SDK launcher', 'stock'],
    win: ["Emulator's own window", 'inside the QEMU process', 'stock'], winSeparate: false,
    hv: ['KVM', 'built into the kernel', 'stock'],
    vm: 'qemu-system-x86_64: official classic engine, QEMU 2.12',
    vio: ['virtio hardware', 'disk, network, input, balloon', 'stock'],
    gfx: ['gfxstream host side', 'draws on the host GPU', 'stock'],
    guest: 'Guest: Android 17, Google Play image, x86_64',
    krn: ['Kernel, virtio drivers', 'from the image, unmodified', 'stock'],
    gdrv: ['Guest GPU driver', 'packs drawing commands', 'stock'],
    ksu: null,
    sys: ['Android system', 'the image as it comes, files unmodified', 'stock'],
    app: ['Apps and games', 'ARM64 via image translator', 'stock'],
    status: "Experimental: supported on the manager's main, no package yet.",
  },
  {
    id: 'mac', name: 'macOS (Apple Silicon)', host: 'Host: macOS, Apple Silicon',
    lch: ['emulator', 'official SDK launcher', 'stock'],
    win: ["Emulator's own window", 'inside the QEMU process', 'stock'], winSeparate: false,
    hv: ['HVF', 'Hypervisor.framework', 'stock'],
    vm: 'qemu-system-aarch64: official classic engine, own build in progress',
    vio: ['virtio hardware', 'disk, network, input', 'stock'],
    gfx: ['gfxstream host side', 'draws on the host GPU', 'stock'],
    guest: 'Guest: Android 15, Google APIs image, arm64',
    krn: ['Kernel, virtio drivers', 'from the image, unmodified', 'stock'],
    gdrv: ['Guest GPU driver', 'packs drawing commands', 'stock'],
    ksu: null,
    sys: ['Android system', 'the image as it comes, files unmodified', 'stock'],
    app: ['Apps and games', 'ARM64 code runs directly', 'stock'],
    status: 'No package released yet; a self-built core is in progress, and there is no Android 17 yet.',
  },
]

const platforms = computed(() => (en.value ? enData : zh))
const current = ref('win')
const p = computed(() => platforms.value.find((x) => x.id === current.value) ?? platforms.value[0])

const t = computed(() =>
  en.value
    ? {
        pick: 'Host platform', mgr: ['Manager and CLI', 'shared by all platforms'],
        hw: 'virtual hardware', pipe: 'graphics pipe',
        ours: 'Built or patched by ModAVD', stock: 'Used as it comes',
        title: 'Engine and guest layers', desc: 'Host engine on top, guest Android below, joined by virtual hardware and the graphics pipe.',
      }
    : {
        pick: '宿主平台', mgr: ['管理器和命令行', '三个平台共用'],
        hw: '虚拟硬件', pipe: '显卡管道',
        ours: 'ModAVD 自编或打了补丁', stock: '原样拿来用',
        title: '引擎和客体的分层', desc: '上面是宿主上的引擎，下面是客体安卓，两层经虚拟硬件和显卡管道相连。',
      },
)
</script>

<template>
  <div class="pa">
    <div class="pa-tabs" role="group" :aria-label="t.pick">
      <button
        v-for="x in platforms" :key="x.id" type="button"
        :aria-pressed="x.id === current" @click="current = x.id"
      >{{ x.name }}</button>
    </div>
    <svg viewBox="0 0 716 508" role="img" class="pa-svg">
      <title>{{ t.title }}</title>
      <desc>{{ t.desc }}</desc>
      <defs>
        <marker id="pa-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1 L9 5 L1 9" class="pa-head" />
        </marker>
      </defs>

      <rect class="pa-zone" x="16" y="12" width="684" height="264" rx="14" />
      <text class="pa-zt" x="34" y="36">{{ p.host }}</text>

      <g class="ours">
        <rect x="40" y="52" width="164" height="56" rx="8" />
        <text class="pa-t" x="122" y="74">{{ t.mgr[0] }}</text>
        <text class="pa-s" x="122" y="93">{{ t.mgr[1] }}</text>
      </g>
      <g :class="p.lch[2]">
        <rect x="230" y="52" width="204" height="56" rx="8" />
        <text class="pa-t" x="332" y="74">{{ p.lch[0] }}</text>
        <text class="pa-s" x="332" y="93">{{ p.lch[1] }}</text>
      </g>
      <g :class="p.win[2]">
        <rect x="452" y="52" width="212" height="56" rx="8" />
        <text class="pa-t" x="558" y="74">{{ p.win[0] }}</text>
        <text class="pa-s" x="558" y="93">{{ p.win[1] }}</text>
      </g>
      <line class="pa-line" x1="207" y1="80" x2="227" y2="80" marker-end="url(#pa-arrow)" />
      <line class="pa-line" x1="332" y1="110" x2="332" y2="129" marker-end="url(#pa-arrow)" />
      <line
        class="pa-line" :class="{ dashed: !p.winSeparate }" x1="558" y1="111" x2="558" y2="129"
        :marker-start="p.winSeparate ? 'url(#pa-arrow)' : undefined"
        :marker-end="p.winSeparate ? 'url(#pa-arrow)' : undefined"
      />

      <g :class="p.hv[2]">
        <rect x="40" y="168" width="164" height="56" rx="8" />
        <text class="pa-t" x="122" y="190">{{ p.hv[0] }}</text>
        <text class="pa-s" x="122" y="209">{{ p.hv[1] }}</text>
      </g>
      <line class="pa-line" x1="204" y1="196" x2="222" y2="196" />

      <rect class="pa-vm" x="222" y="132" width="454" height="104" rx="10" />
      <text class="pa-zt" x="234" y="154">{{ p.vm }}</text>
      <g :class="p.vio[2]">
        <rect x="230" y="168" width="204" height="56" rx="8" />
        <text class="pa-t" x="332" y="190">{{ p.vio[0] }}</text>
        <text class="pa-s" x="332" y="209">{{ p.vio[1] }}</text>
      </g>
      <g :class="p.gfx[2]">
        <rect x="452" y="168" width="212" height="56" rx="8" />
        <text class="pa-t" x="558" y="190">{{ p.gfx[0] }}</text>
        <text class="pa-s" x="558" y="209">{{ p.gfx[1] }}</text>
      </g>

      <line class="pa-line" x1="332" y1="227" x2="332" y2="343" marker-start="url(#pa-arrow)" marker-end="url(#pa-arrow)" />
      <line class="pa-line" x1="558" y1="343" x2="558" y2="227" marker-end="url(#pa-arrow)" />
      <text class="pa-l" x="342" y="294">{{ t.hw }}</text>
      <text class="pa-l" x="568" y="294">{{ t.pipe }}</text>

      <rect class="pa-zone" x="16" y="300" width="684" height="196" rx="14" />
      <text class="pa-zt" x="34" y="324">{{ p.guest }}</text>

      <g v-if="p.ksu" :class="p.ksu[2]">
        <rect x="40" y="346" width="164" height="56" rx="8" />
        <text class="pa-t" x="122" y="368">{{ p.ksu[0] }}</text>
        <text class="pa-s" x="122" y="387">{{ p.ksu[1] }}</text>
      </g>
      <line v-if="p.ksu" class="pa-line" x1="207" y1="374" x2="227" y2="374" marker-end="url(#pa-arrow)" />
      <g :class="p.krn[2]">
        <rect x="230" y="346" width="204" height="56" rx="8" />
        <text class="pa-t" x="332" y="368">{{ p.krn[0] }}</text>
        <text class="pa-s" x="332" y="387">{{ p.krn[1] }}</text>
      </g>
      <g :class="p.gdrv[2]">
        <rect x="452" y="346" width="212" height="56" rx="8" />
        <text class="pa-t" x="558" y="368">{{ p.gdrv[0] }}</text>
        <text class="pa-s" x="558" y="387">{{ p.gdrv[1] }}</text>
      </g>
      <g :class="p.sys[2]">
        <rect x="40" y="424" width="394" height="56" rx="8" />
        <text class="pa-t" x="237" y="446">{{ p.sys[0] }}</text>
        <text class="pa-s" x="237" y="465">{{ p.sys[1] }}</text>
      </g>
      <g :class="p.app[2]">
        <rect x="452" y="424" width="212" height="56" rx="8" />
        <text class="pa-t" x="558" y="446">{{ p.app[0] }}</text>
        <text class="pa-s" x="558" y="465">{{ p.app[1] }}</text>
      </g>
      <line class="pa-line" x1="558" y1="422" x2="558" y2="405" marker-end="url(#pa-arrow)" />
    </svg>
    <div class="pa-foot">
      <span><i class="sw ours" />{{ t.ours }}</span>
      <span><i class="sw stock" />{{ t.stock }}</span>
    </div>
    <p class="pa-status">{{ p.status }}</p>
  </div>
</template>

<style scoped>
.pa { margin: 16px 0 24px; }
.pa-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.pa-tabs button {
  padding: 4px 12px; font-size: 14px; line-height: 22px; border-radius: 8px;
  border: 1px solid var(--vp-c-divider); color: var(--vp-c-text-2); background: transparent;
}
.pa-tabs button:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-text-1); }
.pa-tabs button[aria-pressed='true'] {
  border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft);
}
.pa-svg { display: block; width: 100%; height: auto; }
.pa-zone { fill: none; stroke: var(--vp-c-divider); stroke-width: 1; stroke-dasharray: 5 4; }
.pa-vm { fill: none; stroke: var(--vp-c-border); stroke-width: 1; }
.pa-zt { font-size: 13px; font-weight: 600; fill: var(--vp-c-text-2); dominant-baseline: central; }
.pa-t { font-size: 14px; font-weight: 600; fill: var(--vp-c-text-1); text-anchor: middle; dominant-baseline: central; }
.pa-s { font-size: 12px; fill: var(--vp-c-text-2); text-anchor: middle; dominant-baseline: central; }
.pa-l { font-size: 12px; fill: var(--vp-c-text-3); dominant-baseline: central; }
.ours rect { fill: var(--vp-c-brand-soft); stroke: var(--vp-c-brand-1); stroke-width: 1; }
.stock rect { fill: var(--vp-c-bg-soft); stroke: var(--vp-c-text-3); stroke-width: 1; stroke-dasharray: 4 3; }
.pa-line { stroke: var(--vp-c-text-3); stroke-width: 1.2; fill: none; }
.pa-line.dashed { stroke-dasharray: 3 3; }
.pa-head { fill: none; stroke: var(--vp-c-text-3); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.pa-foot { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 8px; font-size: 13px; color: var(--vp-c-text-2); }
.pa-foot span { display: inline-flex; align-items: center; gap: 6px; }
.sw { display: inline-block; width: 14px; height: 14px; border-radius: 4px; }
.sw.ours { background: var(--vp-c-brand-soft); border: 1px solid var(--vp-c-brand-1); }
.sw.stock { background: var(--vp-c-bg-soft); border: 1px dashed var(--vp-c-text-3); }
.pa-status { margin: 8px 0 0; font-size: 14px; color: var(--vp-c-text-2); }
</style>
