<template>
  <q-layout view="hHh LpR lff" class="sig-layout">
    <!-- One navy frame: the bar on top (logo, search, user) and the menu under it -->
    <q-header class="sig-header">
      <q-toolbar class="sig-header__bar">
        <q-btn
          v-if="user && $q.screen.lt.md"
          flat
          round
          dense
          icon="menu"
          :aria-label="labels.shell.menuOpen"
          class="q-mr-xs"
          @click="drawer = !drawer"
        />
        <a v-if="$q.screen.gt.xs" :href="brandHref" class="sig-header__brand row items-center">
          <img class="sig-header__logo" :src="logo" :alt="logoAlt" />
        </a>
        <div v-if="user && $slots.search" class="sig-header__search"><slot name="search" /></div>
        <q-space />
        <q-btn
          v-if="!user"
          flat
          no-caps
          icon="login"
          class="sig-header__user"
          @click="emit('login')"
        >
          {{ labels.shell.login }}
        </q-btn>
        <q-btn v-else flat no-caps class="sig-header__user">
          <q-avatar size="30px" class="sig-header__avatar">
            {{ user.initials }}
          </q-avatar>
          <span v-if="$q.screen.gt.xs" class="q-ml-sm">{{ user.name }}</span>
          <q-icon name="arrow_drop_down" size="20px" class="q-ml-xs" />
          <ActionMenu :items="userMenu" />
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-if="user"
      v-model="drawer"
      side="left"
      show-if-above
      class="sig-nav text-white column no-wrap"
      :mini="mini"
      :width="248"
      :mini-width="68"
      :breakpoint="1024"
    >
      <q-scroll-area class="col">
        <q-list class="sig-nav__list">
          <template v-for="group in groups" :key="group.label">
            <q-item-label v-if="!mini" header class="sig-nav__group">
              {{ group.label }}
            </q-item-label>
            <q-separator v-else dark class="sig-nav__separator" />
            <q-item
              v-for="item in group.items"
              :key="item.label"
              :to="item.to"
              :exact="item.exact ?? false"
              clickable
              class="sig-nav__item"
              active-class="sig-nav__item--active"
            >
              <q-item-section avatar>
                <q-icon :name="item.icon" size="22px" />
              </q-item-section>
              <q-item-section>{{ item.label }}</q-item-section>
              <q-tooltip v-if="mini" anchor="center right" self="center left">
                {{ item.label }}
              </q-tooltip>
            </q-item>
          </template>
        </q-list>
      </q-scroll-area>

      <div v-if="$q.screen.gt.sm" class="sig-nav__footer row">
        <q-btn
          flat
          round
          dense
          :icon="mini ? 'chevron_right' : 'chevron_left'"
          :aria-label="mini ? labels.shell.menuExpand : labels.shell.menuCollapse"
          @click="mini = !mini"
        />
      </div>
    </q-drawer>

    <q-page-container>
      <q-page class="sig-page">
        <!-- The card of the page, and beside it the card of a preview (a list sends it
             here) -->
        <div class="sig-content-row">
          <div class="sig-content">
            <slot />
          </div>
          <div id="sig-side-panel" class="sig-side-panel-host" />
        </div>

        <footer class="sig-footer">
          <div class="sig-footer__links">
            <a
              v-for="link in footerLinks"
              :key="link.label"
              :href="link.href"
              :target="link.external ? '_blank' : undefined"
              :rel="link.external ? 'noopener' : undefined"
            >
              {{ link.label }}
            </a>
          </div>
          <span>{{ copyright }}</span>
        </footer>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script lang="ts">
import type { RouteLocationRaw } from 'vue-router'

/** A page of the menu */
export interface NavItem {
  label: string
  icon: string
  to: RouteLocationRaw
  /** Active only on exactly this path (the home page) */
  exact?: boolean
}

/** A titled group of pages of the menu */
export interface NavGroup {
  label: string
  items: NavItem[]
}

export interface FooterLink {
  label: string
  href: string
  /** Opens in a new tab */
  external?: boolean
}

/** The signed-in user, as the bar shows them */
export interface ShellUser {
  name: string
  /** The letters of the avatar */
  initials: string
}
</script>

<script setup lang="ts">
import { useQuasar } from 'quasar'
import { ref } from 'vue'

import ActionMenu, { type ActionItem } from './ActionMenu.vue'
import { useUiLabels } from './labels'

// The frame of an app: the navy bar (logo, a search the app gives, the user), the menu,
// the rounded light panel the page (the default slot) stands on, and the footer. The
// panel also hosts the preview of a list (ListPage). Without a `user` (not signed in)
// there is no menu: only the bar, with a sign-in button.
defineProps<{
  user?: ShellUser | null
  /** The logo of the bar (an image URL) and the page it opens */
  logo: string
  logoAlt?: string
  brandHref: string
  groups: NavGroup[]
  /** The menu of the user (their profile, sign out) */
  userMenu: ActionItem[]
  footerLinks: FooterLink[]
  copyright: string
}>()
const emit = defineEmits<{ login: [] }>()

const $q = useQuasar()
const labels = useUiLabels()

// Open only where the menu stays beside the page (its breakpoint); on a phone it opens
// with the menu button, never on its own after the login
const drawer = ref($q.screen.width >= 1024)
const mini = ref(false)
</script>
