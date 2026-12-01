<template>
  <div class="sig-record-layout">
    <aside class="sig-record-layout__left"><slot name="left" /></aside>
    <main class="sig-record-layout__main"><slot /></main>
    <aside v-if="$slots.right" class="sig-record-layout__right"><slot name="right" /></aside>
  </div>
</template>

<script setup lang="ts">
// The page of one record (a programme, an application): on the left what it is and
// what can be done with it, in the middle its tabs, on the right what it is related to.
// Two columns on a narrower screen (the right one goes below), one on a phone.
</script>
