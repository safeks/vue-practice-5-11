<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'
import { PASS_GRADE } from '../constants'
import StudentDialog from '../components/StudentDialog.vue'

const $q = useQuasar()

const students = useLocalStorage('students-s5', [
  { id: 1, name: 'Ali', group: 'ИВТ-101', grade: 80, addedAt: '2025-09-01' },
  { id: 2, name: 'Sara', group: 'ИВТ-102', grade: 90, addedAt: '2025-09-03' },
  { id: 3, name: 'Omar', group: 'ИВТ-101', grade: 55, addedAt: '2025-09-05' },
  { id: 4, name: 'Lina', group: 'ПИ-201', grade: 95, addedAt: '2025-09-10' },
  { id: 5, name: 'Timur', group: 'ИВТ-102', grade: 68, addedAt: '2025-09-12' },
  { id: 6, name: 'Elena', group: 'ПИ-201', grade: 48, addedAt: '2025-09-15' },
])

function formatDate(val) {
  if (!val) return '—'
  const date = new Date(val)
  if (Number.isNaN(date.getTime())) return val
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const yyyy = date.getFullYear()
  return `${dd}.${mm}.${yyyy}`
}

/* ---------- таблица ---------- */
const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  { name: 'group', label: 'Группа', field: 'group', align: 'left', sortable: true },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => (row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'),
    align: 'center',
  },
  {
    name: 'addedAt',
    label: 'Добавлен',
    field: 'addedAt',
    align: 'center',
    sortable: true,
    format: formatDate,
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

const filter = ref('')
const selected = ref([])
const pagination = ref({
  sortBy: 'grade',
  descending: true,
  page: 1,
  rowsPerPage: 5,
})

const average = computed(() => {
  if (students.value.length === 0) return 0
  const sum = students.value.reduce((acc, s) => acc + s.grade, 0)
  return Math.round(sum / students.value.length)
})

/* ---------- окно добавления и редактирования ---------- */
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

function onSave({ name, group, grade }) {
  if (editing.value) {
    editing.value.name = name
    editing.value.group = group
    editing.value.grade = grade
    $q.notify({ type: 'positive', message: 'Данные сохранены', position: 'top-right' })
  } else {
    const nextId = students.value.reduce((m, s) => Math.max(m, s.id), 0) + 1
    const today = new Date().toISOString().slice(0, 10)
    students.value.push({ id: nextId, name, group, grade, addedAt: today })
    $q.notify({
      type: 'positive',
      message: `Студент ${name} добавлен`,
      position: 'top-right',
    })
  }
}

/* ---------- Упражнение 2: быстрое изменение оценки ---------- */
function quickGradeChange(row) {
  $q.dialog({
    title: 'Изменить оценку',
    message: `Введите новую оценку для студента ${row.name} (0–100):`,
    prompt: {
      model: String(row.grade),
      type: 'number',
    },
    cancel: 'Отмена',
    ok: { label: 'Сохранить', color: 'primary' },
    persistent: true,
  }).onOk((val) => {
    const trimmed = String(val ?? '').trim()
    const num = Number(trimmed)
    if (trimmed === '' || Number.isNaN(num) || num < 0 || num > 100) {
      $q.notify({
        type: 'negative',
        message: 'Оценка должна быть числом от 0 до 100',
        position: 'top-right',
      })
      return
    }
    row.grade = num
    $q.notify({
      type: 'positive',
      message: `Оценка студента ${row.name} обновлена: ${num}`,
      position: 'top-right',
    })
  })
}

/* ---------- удаление с подтверждением ---------- */
function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить студента ${row.name}?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    students.value = students.value.filter((s) => s.id !== row.id)
    selected.value = selected.value.filter((s) => s.id !== row.id)
    $q.notify({ type: 'info', message: 'Студент удалён', position: 'top-right' })
  })
}

function confirmDeleteSelected() {
  const ids = selected.value.map((s) => s.id)
  $q.dialog({
    title: 'Удаление',
    message: `Удалить выбранных студентов (${ids.length})?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    students.value = students.value.filter((s) => !ids.includes(s.id))
    selected.value = []
    $q.notify({ type: 'info', message: `Удалено: ${ids.length}`, position: 'top-right' })
  })
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h5">Студенты</div>
      <q-space />
      <q-badge color="primary" class="q-pa-sm">
        Средний балл: {{ average }}
      </q-badge>
    </div>

    <q-table
      title="Список студентов"
      :rows="students"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      selection="multiple"
      v-model:selected="selected"
      no-data-label="Студентов нет"
      flat
      bordered
    >
      <template #top-right>
        <q-btn
          v-if="selected.length"
          color="negative"
          flat
          icon="delete"
          :label="`Удалить (${selected.length})`"
          class="q-mr-sm"
          @click="confirmDeleteSelected"
        />
        <q-input
          v-model="filter"
          dense
          outlined
          debounce="300"
          placeholder="Поиск"
          class="q-mr-sm"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
        <q-btn color="primary" icon="add" label="Добавить" @click="openAdd" />
      </template>

      <template #body-cell-grade="props">
        <q-td :props="props">
          <q-badge
            :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
            :label="props.row.grade"
          />
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            dense
            color="amber-8"
            icon="grade"
            aria-label="Изменить оценку"
            @click="quickGradeChange(props.row)"
          >
            <q-tooltip>Быстро изменить оценку</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            dense
            color="primary"
            icon="edit"
            aria-label="Редактировать"
            @click="openEdit(props.row)"
          >
            <q-tooltip>Редактировать</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            dense
            color="negative"
            icon="delete"
            aria-label="Удалить"
            @click="confirmDelete(props.row)"
          >
            <q-tooltip>Удалить</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <StudentDialog v-model="dialogOpen" :student="editing" @save="onSave" />
  </q-page>
</template>
