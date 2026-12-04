<template>
  <q-card class="sig-profile-hero">
    <div class="sig-profile-hero__band" />
    <div class="sig-profile-hero__body">
      <q-avatar size="88px" color="secondary" text-color="white" class="sig-profile-hero__avatar">
        {{ profileInitials(firstName, lastName) }}
      </q-avatar>
      <div class="sig-profile-hero__who sig-break">
        <div class="sig-profile-hero__name">{{ firstName }} {{ lastName }}</div>
        <div class="text-muted">{{ email }}</div>
        <div v-if="roles?.length" class="sig-profile-hero__roles">
          <span v-for="role in roles" :key="role" class="sig-profile-hero__role">{{ role }}</span>
        </div>
      </div>
    </div>
  </q-card>
</template>

<script setup lang="ts">
import { profileInitials } from './profile'

// Who the signed-in user is, at the top of their profile
defineProps<{
  firstName: string
  lastName: string
  email: string
  /** The labels of the roles of the user */
  roles?: string[]
}>()
</script>
