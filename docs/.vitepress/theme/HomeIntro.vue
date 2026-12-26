<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

// 首页标题区和功能卡片之间的 15 秒介绍动画：没有声音，循环播放，点一下暂停，再点继续。
// 系统设置了「减少动态效果」的只显示静态图。
const { lang } = useData()

const intro = computed(() => lang.value.startsWith('zh')
  ? { file: 'intro', label: '15 秒介绍动画：主持人举着一块屏幕；明日方舟按空格暂停；不开窗口，游戏在后台接着跑' }
  : { file: 'intro-en', label: 'A 15-second intro: the host holds up a screen; Space pauses Arknights; the game keeps running in the background with no window' })

const paused = ref(false)

function toggle(event: MouseEvent) {
  const video = event.currentTarget as HTMLVideoElement
  if (video.paused) video.play().catch(() => {})
  else video.pause()
}
</script>

<template>
  <div class="home-intro">
    <div class="frame">
      <video
        :key="intro.file"
        :poster="`/videos/${intro.file}.webp`"
        :aria-label="intro.label"
        width="1280"
        height="720"
        autoplay
        loop
        muted
        playsinline
        @click="toggle"
        @pause="paused = true"
        @playing="paused = false"
      >
        <source :src="`/videos/${intro.file}.mp4`" type="video/mp4" media="(prefers-reduced-motion: no-preference)">
      </video>
      <svg v-if="paused" class="play" viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r="36" />
        <path d="M28 21v30l25-15z" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
/* 左右留白和下面的功能卡片一样 */
.home-intro {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px 48px;
}

.frame {
  position: relative;
}

video {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 12px;
}

.play {
  position: absolute;
  inset: 0;
  width: 72px;
  height: 72px;
  margin: auto;
  pointer-events: none;
}

.play circle {
  fill: rgb(0 0 0 / 55%);
}

.play path {
  fill: #fff;
}

@media (min-width: 640px) {
  .home-intro {
    padding: 0 48px 56px;
  }
}

@media (min-width: 960px) {
  .home-intro {
    padding: 0 64px 64px;
  }
}
</style>
