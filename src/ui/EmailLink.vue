<template>
  <a :href="`mailto:${email}`" class="sig-link">{{ parts[0] }}<wbr />{{ parts[1] }}</a>
</template>

<script setup lang="ts">
// The email of someone, as a link. In a narrow card it wraps before the "@"; copied, it is
// still the email as it is.
import { computed } from 'vue'

import { splitEmail } from './email'

const props = defineProps<{ email: string }>()

const parts = computed(() => splitEmail(props.email))
</script>
