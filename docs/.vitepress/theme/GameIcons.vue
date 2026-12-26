<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

// 已实测无问题的游戏：首页和「游戏实测和兼容性报告」页最上面共用这一份名单。
// 标准是在安卓 17 实例上能启动、能正常玩。加游戏时在这里加一行，图标放 docs/public/images/games/（192×192）。
const props = defineProps<{ home?: boolean }>()

const games = [
  { icon: 'arknights', zh: '明日方舟', en: 'Arknights' },
  { icon: 'endfield', zh: '明日方舟：终末地', en: 'Arknights: Endfield' },
  { icon: 'reverse1999', zh: '重返未来：1999', en: 'Reverse: 1999' },
  { icon: 'azurlane', zh: '碧蓝航线', en: 'Azur Lane' },
  { icon: 'houkai2', zh: '崩坏学园2', en: 'Houkai Gakuen 2' },
]

const { lang } = useData()
const zh = computed(() => lang.value.startsWith('zh'))
const link = computed(() => zh.value ? '/develop/testing#verified-games' : '/en/develop/testing#verified-games')
</script>

<template>
  <section class="game-icons" :class="{ home: props.home }">
    <h2 v-if="props.home" class="heading">{{ zh ? '已实测无问题的游戏' : 'Games that work' }}</h2>
    <ul>
      <li v-for="game in games" :key="game.icon">
        <img :src="`/images/games/${game.icon}.jpg`" alt="" width="72" height="72">
        <span>{{ zh ? game.zh : game.en }}</span>
      </li>
    </ul>
    <a v-if="props.home" class="more" :href="link">{{ zh ? '查看测试详情' : 'See test details' }}</a>
  </section>
</template>

<style scoped>
.game-icons ul {
  display: flex;
  flex-wrap: wrap;
  gap: 24px 12px;
  margin: 24px 0;
  padding: 0;
  list-style: none;
}

.game-icons li {
  width: 104px;
  margin: 0;
  text-align: center;
}

.game-icons img {
  display: block;
  width: 72px;
  height: 72px;
  margin: 0 auto 10px;
  border-radius: 16px;
}

.game-icons span {
  display: block;
  color: var(--vp-c-text-1);
  font-size: 14px;
  line-height: 1.5;
  text-wrap: balance;
}

/* 左右留白和介绍动画、功能卡片一样 */
.home {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px 48px;
  text-align: center;
}

.home .heading {
  font-size: 24px;
  font-weight: 600;
  line-height: 1.4;
}

.home ul {
  justify-content: center;
}

.home .more {
  color: var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 500;
}

.home .more:hover {
  color: var(--vp-c-brand-2);
}

@media (min-width: 640px) {
  .home {
    padding: 0 48px 56px;
  }

  .home ul {
    gap: 24px 32px;
  }
}

@media (min-width: 960px) {
  .home {
    padding: 0 64px 64px;
  }
}
</style>
