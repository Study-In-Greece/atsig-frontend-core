<template>
  <q-btn flat round dense color="secondary" :icon="icon" :aria-label="label" @click="emit('open')">
    <q-tooltip>{{ label }}</q-tooltip>
  </q-btn>
</template>

<script setup lang="ts">
// The button that opens a file of a row (its link is asked for when clicked)
withDefaults(defineProps<{ label: string; icon?: string }>(), { icon: 'description' })
const emit = defineEmits<{ open: [] }>()
</script>
