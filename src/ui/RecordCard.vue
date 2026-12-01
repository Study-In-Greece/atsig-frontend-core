<template>
  <section class="sig-record-card" :class="{ 'sig-record-card--frame': frame }">
    <header v-if="title || $slots.action" class="sig-record-card__header row items-center no-wrap">
      <h2 class="sig-section-title">{{ title }}</h2>
      <q-space />
      <slot name="action" />
    </header>
    <div class="sig-record-card__body"><slot /></div>
  </section>
</template>

<script setup lang="ts">
// One box of a record page: a small title (and an action on its right), then the content.
// `frame`: a section of a form, a frame without the shadow of a card.
defineProps<{ title?: string; frame?: boolean }>()
</script>
