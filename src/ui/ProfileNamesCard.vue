<template>
  <RecordCard :title="labels.title">
    <template v-if="editable && !isEditing" #action>
      <q-btn
        flat
        no-caps
        color="secondary"
        icon="edit"
        :label="labels.edit"
        @click="startEditing"
      />
    </template>

    <dl v-if="!isEditing" class="sig-facts">
      <dt>{{ labels.firstName }}</dt>
      <dd>{{ firstName }}</dd>
      <dt>{{ labels.lastName }}</dt>
      <dd>{{ lastName }}</dd>
      <dt>{{ labels.email }}</dt>
      <dd>{{ email }}</dd>
    </dl>

    <q-form v-else class="sig-stack" @submit="onSubmit">
      <div class="row q-col-gutter-md">
        <q-input
          v-model="form.first_name"
          class="col-12 col-sm-6"
          outlined
          dense
          autofocus
          maxlength="255"
          :label="labels.firstName"
          :rules="[filled]"
        />
        <q-input
          v-model="form.last_name"
          class="col-12 col-sm-6"
          outlined
          dense
          maxlength="255"
          :label="labels.lastName"
          :rules="[filled]"
        />
        <q-input
          :model-value="email"
          class="col-12"
          outlined
          dense
          readonly
          :label="labels.email"
          :hint="labels.emailReadonly"
        >
          <template #prepend><q-icon name="lock" /></template>
        </q-input>
      </div>
      <div class="row justify-end q-gutter-sm">
        <q-btn flat no-caps color="secondary" :label="labels.cancel" @click="isEditing = false" />
        <q-btn
          unelevated
          no-caps
          color="secondary"
          type="submit"
          icon="save"
          :label="labels.save"
          :loading="isSaving"
        />
      </div>
    </q-form>
  </RecordCard>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar'
import { ref } from 'vue'

import { useUiLabelGroup } from './labels'
import { trimNames, type ProfileNames } from './profile'
import RecordCard from './RecordCard.vue'

// The personal details of the signed-in user: read, and change of their names
const props = defineProps<{
  firstName: string
  lastName: string
  email: string
  /** Whether there is a record to change */
  editable?: boolean
  /**
   * Saves the names. A rejected promise keeps the form open; the app shows the message
   * of the error.
   */
  save: (names: ProfileNames) => Promise<unknown>
}>()

const $q = useQuasar()
const labels = useUiLabelGroup('profile')

const isEditing = ref(false)
const isSaving = ref(false)
const form = ref<ProfileNames>({ first_name: '', last_name: '' })
const filled = (value: string | null) => !!value?.trim() || labels.nameRequired

function startEditing() {
  form.value = { first_name: props.firstName, last_name: props.lastName }
  isEditing.value = true
}

async function onSubmit() {
  // Enter in a field submits again while the first save runs
  if (isSaving.value) return
  isSaving.value = true
  try {
    await props.save(trimNames(form.value))
  } catch {
    return
  } finally {
    isSaving.value = false
  }
  isEditing.value = false
  $q.notify({ type: 'positive', message: labels.updated, icon: 'check_circle' })
}
</script>
