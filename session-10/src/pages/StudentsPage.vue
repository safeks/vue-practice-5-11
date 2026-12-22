<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import { PASS_GRADE, enrollmentLabel, enrollmentColor } from '../constants'
import StudentDialog from '../components/StudentDialog.vue'

const $q = useQuasar()
const router = useRouter()
const store = useStudentsStore()
const { students, average, loading, saving, busy, loaded } = storeToRefs(store)

const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  { name: 'group', label: 'Группа', field: 'group', align: 'left', sortable: true },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  {
    name: 'status',
    label: 'Статус',
    align: 'center',
    field: (row) => (row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'),
  },
  {
    name: 'enrollmentStatus',
    label: 'Статус обучения',
    field: 'status',
    align: 'center',
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

const filter = ref('')
const selected = ref([])
const pagination = ref({
  sortBy: 'name',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

const filteredStudents = computed(() => {
  const q = filter.value.trim().toLowerCase()
  if (!q) return students.value
  return students.value.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      (s.group && s.group.toLowerCase().includes(q)) ||
      enrollmentLabel(s.status).toLowerCase().includes(q)
  )
})

const dialogOpen = ref(false)
const editing = ref(null)

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}

function openStudent(id) {
  router.push({ name: 'student', params: { id } })
}

async function onSave(data) {
  const ok = editing.value
    ? await store.updateStudent(editing.value.id, data)
    : await store.addStudent(data)
  if (!ok) {
    $q.notify({ type: 'negative', message: store.error || 'Повторите позже' })
    return
  }
  selected.value = []
  dialogOpen.value = false
  $q.notify({ type: 'positive', message: 'Данные сохранены' })
}

function confirmDelete(row) {
  confirmIds([row.id])
}

function confirmDeleteSelected() {
  confirmIds(selected.value.map((s) => s.id))
}

function confirmIds(ids) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить студентов (${ids.length})?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(async () => {
    const ok = await store.removeStudents(ids)
    selected.value = []
    $q.notify({
      type: ok ? 'positive' : 'negative',
      message: ok ? 'Удалено' : store.error || 'Повторите позже',
    })
  })
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-gutter-sm q-mb-md">
      <div class="text-h5">Студенты</div>
      <q-badge color="primary" class="q-pa-sm">
        Средний балл: {{ average }}
      </q-badge>
      <q-space />
      <q-btn
        flat
        round
        icon="refresh"
        aria-label="Обновить"
        :disable="busy"
        @click="selected = []; store.loadStudents()"
      />
      <q-btn
        color="primary"
        icon="add"
        :label="$q.screen.gt.xs ? 'Добавить' : ''"
        :disable="busy || !loaded"
        @click="openAdd"
      />
    </div>

    <!-- Режим 1 (Десктоп: md, lg, xl) — Таблица -->
    <q-table
      v-if="$q.screen.gt.sm"
      title="Список студентов"
      :rows="students"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      selection="multiple"
      v-model:selected="selected"
      :loading="loading"
      flat
      bordered
      :no-data-label="loaded ? 'Студентов нет' : 'Данные не загружены'"
    >
      <template #top-right>
        <q-btn
          v-if="selected.length"
          flat
          color="negative"
          icon="delete"
          :label="`Удалить (${selected.length})`"
          :disable="busy || !loaded"
          class="q-mr-sm"
          @click="confirmDeleteSelected"
        />
        <q-input
          v-model="filter"
          dense
          outlined
          debounce="300"
          placeholder="Поиск"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template #body-cell-grade="props">
        <q-td :props="props">
          <q-badge
            :label="props.row.grade"
            :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
          />
        </q-td>
      </template>

      <template #body-cell-enrollmentStatus="props">
        <q-td :props="props">
          <q-badge :color="enrollmentColor(props.row.status)">
            {{ enrollmentLabel(props.row.status) }}
          </q-badge>
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            dense
            icon="visibility"
            aria-label="Подробнее"
            :to="{ name: 'student', params: { id: props.row.id } }"
          />
          <q-btn
            flat
            round
            dense
            icon="edit"
            color="primary"
            aria-label="Редактировать"
            :disable="busy || !loaded"
            @click="openEdit(props.row)"
          />
          <q-btn
            flat
            round
            dense
            icon="delete"
            color="negative"
            aria-label="Удалить"
            :disable="busy || !loaded"
            @click="confirmDelete(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <!-- Поиск для мобильного и планшетного режимов -->
    <template v-else>
      <q-input
        v-model="filter"
        dense
        outlined
        clearable
        debounce="200"
        placeholder="Поиск по имени, группе или статусу"
        class="q-mb-md"
      >
        <template #append>
          <q-icon name="search" />
        </template>
      </q-input>

      <q-spinner v-if="loading" color="primary" size="40px" />
      <div v-else-if="!loaded" class="text-subtitle1">Данные не загружены.</div>
      <div v-else-if="!filteredStudents.length" class="text-subtitle1">
        Студентов нет.
      </div>

      <!-- Режим 2 (Планшет: sm) — Сетка карточек -->
      <div v-else-if="$q.screen.sm" class="row q-col-gutter-md">
        <div v-for="s in filteredStudents" :key="s.id" class="col-6">
          <q-card flat bordered>
            <q-card-section class="cursor-pointer" @click="openStudent(s.id)">
              <div class="row items-center no-wrap">
                <div class="text-subtitle1 text-weight-medium ellipsis">{{ s.name }}</div>
                <q-space />
                <q-badge :color="s.grade >= PASS_GRADE ? 'positive' : 'negative'">
                  {{ s.grade }}
                </q-badge>
              </div>
              <div class="text-caption q-mt-xs">
                {{ s.group || 'Без группы' }}
              </div>
              <q-badge class="q-mt-xs" :color="enrollmentColor(s.status)">
                {{ enrollmentLabel(s.status) }}
              </q-badge>
            </q-card-section>
            <q-separator />
            <q-card-actions align="right">
              <q-btn flat dense icon="visibility" @click="openStudent(s.id)" />
              <q-btn
                flat
                dense
                color="primary"
                icon="edit"
                :disable="busy"
                @click="openEdit(s)"
              />
              <q-btn
                flat
                dense
                color="negative"
                icon="delete"
                :disable="busy"
                @click="confirmDelete(s)"
              />
            </q-card-actions>
          </q-card>
        </div>
      </div>

      <!-- Режим 3 (Телефон: xs) — Компактный список q-list + q-item -->
      <q-list v-else bordered separator class="rounded-borders">
        <q-item
          v-for="s in filteredStudents"
          :key="s.id"
          clickable
          v-ripple
          @click="openStudent(s.id)"
        >
          <q-item-section>
            <q-item-label class="text-weight-medium">{{ s.name }}</q-item-label>
            <q-item-label caption>
              {{ s.group || 'Без группы' }} · {{ enrollmentLabel(s.status) }}
            </q-item-label>
          </q-item-section>

          <q-item-section side>
            <div class="row items-center q-gutter-xs">
              <q-badge :color="s.grade >= PASS_GRADE ? 'positive' : 'negative'">
                {{ s.grade }}
              </q-badge>
              <q-btn
                flat
                round
                dense
                size="sm"
                color="primary"
                icon="edit"
                :disable="busy"
                @click.stop="openEdit(s)"
              />
              <q-btn
                flat
                round
                dense
                size="sm"
                color="negative"
                icon="delete"
                :disable="busy"
                @click.stop="confirmDelete(s)"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </template>

    <StudentDialog
      v-model="dialogOpen"
      :student="editing"
      :saving="saving"
      @save="onSave"
    />
  </q-page>
</template>
