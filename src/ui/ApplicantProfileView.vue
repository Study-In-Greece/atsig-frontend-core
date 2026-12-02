<template>
  <div class="sig-stack">
    <!-- Who: photo, name, the profiles they gave, their files -->
    <div class="row items-center no-wrap q-gutter-x-md">
      <q-avatar size="64px">
        <img :src="photo" :alt="labels.photo" />
      </q-avatar>
      <div class="col">
        <div class="sig-subheading q-mb-none">{{ profile.first_name }} {{ profile.last_name }}</div>
        <div v-if="links.length" class="row q-gutter-x-sm">
          <a
            v-for="link in links"
            :key="link.label"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="sig-link"
          >
            {{ link.label }}
          </a>
        </div>
      </div>
    </div>
    <div class="row q-gutter-sm">
      <q-btn
        v-if="profile.cv"
        outline
        no-caps
        size="sm"
        color="secondary"
        icon="description"
        :label="labels.cv"
        @click="emit('openFile', profile.cv)"
      />
      <q-btn
        outline
        no-caps
        size="sm"
        color="secondary"
        icon="folder_zip"
        :label="labels.folder"
        :loading="downloading"
        @click="emit('downloadFolder')"
      />
    </div>

    <section>
      <h3 class="sig-subheading">{{ labels.details }}</h3>
      <dl class="sig-facts">
        <dt>{{ labels.email }}</dt>
        <dd>
          <a :href="`mailto:${profile.email}`" class="sig-link">{{ profile.email }}</a>
        </dd>
        <dt>{{ labels.phone }}</dt>
        <dd>
          <a v-if="profile.phone" :href="`tel:${profile.phone}`" class="sig-link">{{
            profile.phone
          }}</a>
          <a
            v-if="profile.has_whatsapp && digits"
            :href="`https://wa.me/${digits}`"
            target="_blank"
            rel="noopener noreferrer"
            class="sig-link q-ml-sm"
            >WhatsApp</a
          >
          <a
            v-if="profile.has_viber && digits"
            :href="`viber://chat?number=${digits}`"
            class="sig-link q-ml-sm"
            >Viber</a
          >
        </dd>
        <dt>{{ labels.birth }}</dt>
        <dd>{{ formatDate(profile.date_of_birth) }} · {{ profile.place_of_birth }}</dd>
        <dt>{{ labels.gender }}</dt>
        <dd>{{ enumLabel('gender', profile.gender) }}</dd>
        <dt>{{ labels.nationalities }}</dt>
        <dd>{{ profile.nationalities?.join(', ') || '—' }}</dd>
        <dt>{{ labels.idNumber }}</dt>
        <dd>{{ profile.id_number }}</dd>
      </dl>
    </section>

    <section>
      <h3 class="sig-subheading">{{ labels.sections.contact }}</h3>
      <div v-if="!profile.contact_infos.length" class="text-muted">{{ labels.none }}</div>
      <div v-else class="sig-stack sig-stack--sm">
        <div v-for="contact in profile.contact_infos" :key="contact.id" class="sig-item-row">
          <div class="text-weight-medium">
            {{ contact.address }}, {{ contact.postal_code }} {{ contact.city }},
            {{ contact.country }}
          </div>
          <div class="text-muted">
            {{ enumLabel('contact_type', contact.type) }} ·
            <a v-if="contact.phone" :href="`tel:${contact.phone}`" class="sig-link">{{
              contact.phone
            }}</a>
          </div>
        </div>
      </div>
    </section>

    <section>
      <h3 class="sig-subheading">{{ labels.sections.education }}</h3>
      <div v-if="!profile.education_degrees.length" class="text-muted">{{ labels.none }}</div>
      <div v-else class="sig-stack sig-stack--sm">
        <div v-for="degree in profile.education_degrees" :key="degree.id" class="sig-item-row">
          <div class="row items-start no-wrap q-gutter-x-sm">
            <div class="col">
              <div class="text-weight-medium">
                {{ degree.title }} · {{ enumLabel('degree_type', degree.degree_type) }}
              </div>
              <div>{{ degree.institution }} — {{ degree.department }}, {{ degree.country }}</div>
              <div class="text-muted">
                {{ formatDate(degree.enrollment_date) }} –
                {{ formatDate(degree.graduation_date) }} ·
                {{ labels.grade(degree.grade) }}
              </div>
              <div v-if="degree.dissertation_title" class="text-muted">
                {{ labels.dissertation }}: {{ degree.dissertation_title }}
              </div>
            </div>
            <FileButton
              v-if="degree.degree_file"
              :label="labels.file"
              @open="emit('openFile', degree.degree_file)"
            />
            <FileButton
              v-if="degree.dissertation_file"
              :label="labels.dissertationFile"
              icon="menu_book"
              @open="emit('openFile', degree.dissertation_file)"
            />
          </div>
        </div>
      </div>
    </section>

    <section>
      <h3 class="sig-subheading">{{ labels.sections.languages }}</h3>
      <div v-if="!profile.language_degrees.length" class="text-muted">{{ labels.none }}</div>
      <div v-else class="sig-stack sig-stack--sm">
        <div
          v-for="degree in profile.language_degrees"
          :key="degree.id"
          class="sig-item-row row items-start no-wrap"
        >
          <div class="col">
            <div class="text-weight-medium">{{ degree.language }} · {{ degree.title }}</div>
            <div class="text-muted">
              {{ formatDate(degree.acquisition_date) }} · {{ labels.score(degree.score) }}
            </div>
          </div>
          <FileButton
            v-if="degree.degree_file"
            :label="labels.file"
            @open="emit('openFile', degree.degree_file)"
          />
        </div>
      </div>
    </section>

    <section>
      <h3 class="sig-subheading">{{ labels.sections.work }}</h3>
      <div v-if="!profile.work_experiences.length" class="text-muted">{{ labels.none }}</div>
      <div v-else class="sig-stack sig-stack--sm">
        <div
          v-for="work in profile.work_experiences"
          :key="work.id"
          class="sig-item-row row items-start no-wrap"
        >
          <div class="col">
            <div class="text-weight-medium">{{ work.position }} · {{ work.organization }}</div>
            <div class="text-muted">
              {{ work.city }}, {{ work.country }} · {{ formatDate(work.start_date) }} –
              {{ work.end_date ? formatDate(work.end_date) : labels.now }}
            </div>
            <p v-if="work.job_description" class="sig-text-block">{{ work.job_description }}</p>
          </div>
          <FileButton
            v-if="work.work_experience_file"
            :label="labels.file"
            @open="emit('openFile', work.work_experience_file)"
          />
        </div>
      </div>
    </section>

    <section>
      <h3 class="sig-subheading">{{ labels.sections.certifications }}</h3>
      <div v-if="!profile.certifications.length" class="text-muted">{{ labels.none }}</div>
      <div v-else class="sig-stack sig-stack--sm">
        <div
          v-for="certification in profile.certifications"
          :key="certification.id"
          class="sig-item-row row items-start no-wrap"
        >
          <div class="col">
            <div class="text-weight-medium">
              {{ certification.name }} · {{ certification.issue_organization }}
            </div>
            <div class="text-muted">
              {{ formatDate(certification.issue_date) }} ·
              {{
                certification.is_expiring && certification.end_date
                  ? labels.expires(formatDate(certification.end_date))
                  : labels.noExpiry
              }}
            </div>
            <div v-if="certification.credential_id || webUrl(certification.credential_url)">
              {{ labels.credential }}:
              <span v-if="certification.credential_id">{{ certification.credential_id }}</span>
              <a
                v-if="webUrl(certification.credential_url)"
                :href="webUrl(certification.credential_url)"
                target="_blank"
                rel="noopener noreferrer"
                class="sig-link q-ml-xs"
              >
                {{ webUrl(certification.credential_url) }}
              </a>
            </div>
          </div>
          <FileButton
            v-if="certification.certification_file"
            :label="labels.file"
            @open="emit('openFile', certification.certification_file)"
          />
        </div>
      </div>
    </section>

    <section>
      <h3 class="sig-subheading">{{ labels.sections.other }}</h3>
      <div v-if="!profile.other_documents.length" class="text-muted">{{ labels.none }}</div>
      <div v-else class="sig-stack sig-stack--sm">
        <div
          v-for="document in profile.other_documents"
          :key="document.id"
          class="sig-item-row row items-center no-wrap"
        >
          <div class="col">{{ document.title }}</div>
          <FileButton
            v-if="document.document_file"
            :label="labels.file"
            @open="emit('openFile', document.document_file)"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  applicantProfileLinks,
  phoneDigits,
  webUrl,
  type ApplicantProfileData,
} from '@atsig/frontend-core'
import { useDateFormat } from '@atsig/frontend-core/vue'
import { computed } from 'vue'

import FileButton from './FileButton.vue'
import { useUiLabelGroup } from './labels'

// The profile of an applicant, in one page: details, addresses, studies, languages, work,
// certifications and other documents. Only shows: the page reads the profile, asks for
// the link of a file when `openFile` says which (a key of the storage) and downloads the
// files of the applicant on `downloadFolder`. Links typed by the applicant open only as
// web addresses.
const props = defineProps<{
  profile: ApplicantProfileData
  /** The photo of the applicant (a link), or the default of the app */
  photo: string
  /** The download of every file is in progress */
  downloading?: boolean
}>()
const emit = defineEmits<{ openFile: [key: string]; downloadFolder: [] }>()

const labels = useUiLabelGroup('applicantProfile')
const enumLabel = useUiLabelGroup('enumLabel')
const { formatDate } = useDateFormat()

const links = computed(() => applicantProfileLinks(props.profile))
const digits = computed(() => phoneDigits(props.profile.phone))
</script>
