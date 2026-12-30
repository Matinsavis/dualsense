<script setup lang="ts">
import { Tooltip } from 'floating-vue'
import { computed } from 'vue'
import { useUpgradeStore } from '@/store/upgrade'
import { usePageStore } from '@/store/page'
import GitVersion from './common/GitVersion.vue'
import NewVersionDiff from './NewVersionDiff.vue'

const upgradeStore = useUpgradeStore()
const pageStore = usePageStore()
const isPersian = computed(() => pageStore.locale.toLowerCase().startsWith('fa'))
</script>

<template>
  <footer>
    <div class="footer">
      <div class="left">
        <i18n-t keypath="application.footer.copyright" tag="div" scope="global">
          <template #year>
            <span>{{ new Date().getFullYear() }}</span>
          </template>
          <template #author>
            <a href="https://matinsavis.ir" target="_blank" rel="noopener noreferrer" class="dou-sc-link">matin</a>
          </template>
        </i18n-t>
      </div>
      <nav class="guides" :aria-label="isPersian ? 'راهنماها' : 'Guides'">
        <template v-if="isPersian">
          <a href="/guides/ps5-controller-tester/">راهنمای تست آنلاین دسته PS5</a>
          <a href="/guides/controller-health/">راهنمای سلامت دسته</a>
          <a href="/guides/stick-drift/">تست و رفع دریفت</a>
        </template>
        <template v-else>
          <a href="/en/guides/ps5-controller-tester/">PS5 controller testing</a>
          <a href="/en/guides/controller-health/">Controller health</a>
          <a href="/en/guides/stick-drift/">Stick drift guide</a>
        </template>
      </nav>
      <div class="right">
        <Tooltip
          v-if="['upgrading', 'waiting'].includes(upgradeStore.upgradeState)" :triggers="['hover', 'focus']" :popper-triggers="['hover', 'focus']" :delay="{
            show: 0,
            hide: 100,
          }"
        >
          <div tabindex="0">
            <div v-if="upgradeStore.upgradeState === 'upgrading'" class="i-mingcute-loading-3-fill animate-spin" />
            <div v-else class="i-mingcute-check-circle-fill" />
          </div>
          <template #popper>
            <NewVersionDiff class="px-0 py-1.5 max-w-250px!" :show-upgrade-button="true" />
          </template>
        </Tooltip>
        <GitVersion />
      </div>
    </div>
  </footer>
</template>

<style scoped lang="scss">
footer {
  @apply select-none;
  @apply w-full px-2;

  .footer {
    @apply max-w-[var(--max-width)] w-full;
    @apply flex justify-between items-center flex-wrap gap-2 mx-auto my-2;
    @apply dou-sc-container;
  }

  .right {
    @apply flex gap-2 flex-nowrap items-center;
  }

  .guides {
    @apply flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs opacity-70;
  }

  .guides a {
    @apply dou-sc-link;
  }
}
</style>
