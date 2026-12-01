<template>
  <q-menu anchor="bottom right" self="top right" :offset="[0, 4]">
    <q-list class="sig-menu-list">
      <q-item
        v-for="item in shown"
        :key="item.label"
        clickable
        v-close-popup
        :to="item.to"
        :class="{ 'sig-menu__danger': item.danger }"
        @click="item.onClick?.()"
      >
        <q-item-section v-if="item.icon" avatar>
          <q-icon :name="item.icon" size="18px" />
        </q-item-section>
        <q-item-section>{{ item.label }}</q-item-section>
      </q-item>
    </q-list>
  </q-menu>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

// The menu of a button (the ⋮ of a row, "New ▾"): one look and one place for every
// list of actions. Put it inside a q-btn.
export interface ActionItem {
  label: string
  icon?: string
  /** A page to open */
  to?: RouteLocationRaw
  /** Or something to do */
  onClick?: () => void
  /** A destructive action (archive, delete): in red */
  danger?: boolean
  /** Not offered (e.g. a role cannot do it) */
  hidden?: boolean
}

const props = defineProps<{ items: ActionItem[] }>()

const shown = computed(() => props.items.filter((item) => !item.hidden))
</script>
