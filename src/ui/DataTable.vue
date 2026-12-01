<template>
  <q-table
    v-model:pagination="tablePagination"
    flat
    dense
    color="secondary"
    class="sig-table"
    :rows="rows"
    :columns="columns"
    :visible-columns="visibleColumns"
    :row-key="rowKey"
    :loading="loading"
    :grid="$q.screen.lt.sm"
    :rows-per-page-options="[10, 25, 50, 100]"
    :filter="local ? filter : undefined"
    :selection="selection ?? 'none'"
    hide-selected-banner
    :table-row-class-fn="rowClass"
    v-model:selected="selected"
    @request="(request) => (tablePagination = request.pagination)"
  >
    <template v-for="(_, name) in passThrough" #[name]="scope">
      <slot :name="name" v-bind="scope ?? {}" />
    </template>

    <!-- The column that names the row: a link to its page -->
    <template v-if="linkColumn" #[`body-cell-${linkColumn}`]="scope">
      <q-td :props="scope" class="sig-table__link-cell">
        <div class="sig-table__link">
          <router-link v-if="rowTo?.(scope.row)" :to="rowTo(scope.row)!" class="sig-link">
            {{ scope.value }}
          </router-link>
          <span v-else>{{ scope.value }}</span>
          <q-btn
            v-if="previewable"
            flat
            round
            dense
            icon="preview"
            :color="isPreviewed(scope.row) ? 'secondary' : 'grey-7'"
            :aria-label="labels.list.preview"
            @click.stop="emit('preview', scope.row)"
          >
            <q-tooltip>{{ labels.list.preview }}</q-tooltip>
          </q-btn>
        </div>
      </q-td>
    </template>

    <!-- A column that names another record (or an email, a phone): a link to it -->
    <template v-for="col in linkedColumns" :key="col.name" #[`body-cell-${col.name}`]="scope">
      <q-td :props="scope">
        <router-link
          v-if="cellLink(col, scope.row).to"
          :to="cellLink(col, scope.row).to!"
          class="sig-link sig-table__cell-link"
          @click.stop
        >
          {{ scope.value }}
        </router-link>
        <a
          v-else-if="cellLink(col, scope.row).href"
          :href="cellLink(col, scope.row).href"
          class="sig-link sig-table__cell-link"
          @click.stop
        >
          {{ scope.value }}
        </a>
        <template v-else>{{ scope.value }}</template>
      </q-td>
    </template>

    <template v-if="$slots['row-actions']" #body-cell-actions="scope">
      <q-td :props="scope" auto-width>
        <slot name="row-actions" :row="scope.row" />
      </q-td>
    </template>

    <!-- A phone: one card per row, its name as a link, the actions at the top -->
    <template #item="scope">
      <div class="col-12 q-pa-xs">
        <q-card flat>
          <q-card-section class="row items-start no-wrap q-pb-xs">
            <q-checkbox
              v-if="selection"
              v-model="scope.selected"
              dense
              class="q-mr-sm"
              :aria-label="labels.list.selectRow"
            />
            <div class="col text-weight-bold">
              <template v-for="col in scope.cols" :key="col.name">
                <template v-if="col.name === linkColumn">
                  <router-link v-if="rowTo?.(scope.row)" :to="rowTo(scope.row)!" class="sig-link">
                    {{ col.value }}
                  </router-link>
                  <span v-else>{{ col.value }}</span>
                </template>
              </template>
            </div>
            <q-btn
              v-if="previewable"
              flat
              round
              dense
              icon="preview"
              :color="isPreviewed(scope.row) ? 'secondary' : 'grey-7'"
              :aria-label="labels.list.preview"
              @click.stop="emit('preview', scope.row)"
            />
            <slot name="row-actions" :row="scope.row" />
          </q-card-section>
          <q-list dense class="q-pb-sm">
            <q-item
              v-for="col in scope.cols.filter(
                (c: { name: string }) => c.name !== linkColumn && c.name !== 'actions'
              )"
              :key="col.name"
            >
              <q-item-section class="text-muted">{{ col.label }}</q-item-section>
              <q-item-section side class="text-right sig-table__card-value">
                <router-link
                  v-if="cellLink(col, scope.row).to"
                  :to="cellLink(col, scope.row).to!"
                  class="sig-link sig-table__cell-link"
                >
                  {{ col.value }}
                </router-link>
                <a
                  v-else-if="cellLink(col, scope.row).href"
                  :href="cellLink(col, scope.row).href"
                  class="sig-link sig-table__cell-link"
                >
                  {{ col.value }}
                </a>
                <template v-else>{{ col.value }}</template>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>
    </template>

    <template #no-data>
      <div v-if="error" class="sig-table__state row items-center q-gutter-sm">
        <q-icon name="error_outline" color="negative" size="20px" />
        <span>{{ labels.list.loadError }} {{ labels.errorText(error) }}</span>
        <q-btn
          v-if="error.retryable"
          flat
          dense
          no-caps
          color="secondary"
          icon="refresh"
          :label="labels.retry"
          @click="emit('retry')"
        />
      </div>
      <div v-else-if="!loading" class="sig-table__state text-muted">
        {{ emptyLabel ?? labels.list.empty }}
      </div>
    </template>
  </q-table>
</template>

<script lang="ts">
import type { QTableColumn } from 'quasar'
import type { RouteLocationRaw } from 'vue-router'

/**
 * A column of a DataTable. `required`: always shown (the column settings cannot hide
 * it); `link`: its value links to a record (a route) or to an address (`mailto:`,
 * `tel:`), `undefined` for a row without one.
 */
export type DataColumn<Row extends Record<string, unknown>> = QTableColumn<Row> & {
  required?: boolean
  link?: (row: Row) => RouteLocationRaw | string | undefined
}
</script>

<script setup lang="ts" generic="Row extends Record<string, unknown>">
import type { ApiError, TablePagination } from '@atsig/frontend-core'
import { computed, ref, useSlots } from 'vue'

import { useUiLabels } from './labels'

// The table of a list: dense, paged by the server (v-model:pagination is the URL, see
// useTablePagination), its load error in place of the rows (with "Try again"), cards
// on a phone. `linkColumn` + `rowTo`: the cell that opens the row; slot `row-actions`:
// the menu of a row (a column named `actions`). `selection`: a checkbox per row, the
// ticked rows in v-model:selected (see useBulkSelection). `previewable`: a button after
// the name that emits `preview` (the page opens the row beside the list); the row of
// `previewKey` is marked. A column with `link` (a route, or a `mailto:`/`tel:` address)
// shows its value as a link, unless the page fills that column itself. Other slots pass
// through.
const props = defineProps<{
  rows: Row[]
  columns: DataColumn<Row>[]
  visibleColumns?: string[]
  rowKey: string
  loading: boolean
  error?: ApiError | null
  emptyLabel?: string
  linkColumn?: string
  rowTo?: (row: Row) => RouteLocationRaw | undefined
  selection?: 'multiple' | undefined
  previewable?: boolean
  previewKey?: number | string | null | undefined
  /** The app has the whole list: the table pages, sorts and filters it itself */
  local?: boolean
  /** With `local`: the term the rows are filtered by */
  filter?: string
}>()
const emit = defineEmits<{ retry: []; preview: [row: Row] }>()
const labels = useUiLabels()

const isPreviewed = (row: Row) =>
  props.previewKey !== undefined &&
  props.previewKey !== null &&
  row[props.rowKey] === props.previewKey
const rowClass = (row: Row) => (isPreviewed(row) ? 'sig-table__row--preview' : '')
const pagination = defineModel<TablePagination>('pagination')
// A list the app has whole is paged by the table (its own state); a list of the server
// is paged through v-model:pagination (the URL)
const localPagination = ref<TablePagination>({
  page: 1,
  rowsPerPage: 25,
  sortBy: null,
  descending: false,
})
const tablePagination = computed<TablePagination>({
  get: () => (props.local ? localPagination.value : (pagination.value ?? localPagination.value)),
  set: (value) => {
    if (props.local) localPagination.value = value
    else pagination.value = value
  },
})
const selected = defineModel<Row[]>('selected', { default: () => [] })

const slots = useSlots()

// The columns shown as links (not the name of the row, not those the page fills)
const linkedColumns = computed(() =>
  props.columns.filter(
    (column) =>
      column.link && column.name !== props.linkColumn && !slots[`body-cell-${column.name}`]
  )
)
function cellLink(column: { link?: DataColumn<Row>['link'] }, row: Row) {
  const target = column.link?.(row)
  return typeof target === 'string' ? { href: target } : { to: target }
}
// The slots of the page, without those this component fills
const passThrough = computed(() => {
  const own = new Set(['no-data', 'item', 'row-actions', 'body-cell-actions'])
  if (props.linkColumn) own.add(`body-cell-${props.linkColumn}`)
  return Object.fromEntries(Object.entries(slots).filter(([name]) => !own.has(name)))
})
</script>
