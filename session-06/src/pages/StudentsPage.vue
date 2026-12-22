<script setup>
import { ref, computed } from 'vue'
import { students, PASS_GRADE } from '../data/students'

const search = ref('')

const filteredStudents = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return students
  return students.filter((s) => s.name.toLowerCase().includes(query))
})

const columns = [
  { name: 'id', label: 'ID', field: 'id', align: 'center', sortable: true },
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => (row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'),
    align: 'center',
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]
</script>

<template>
  <q-page class="q-pa-md">
    <div class="row items-center q-mb-md">
      <div class="text-h5">Студенты</div>
      <q-space />
      <q-input
        v-model="search"
        dense
        outlined
        clearable
        placeholder="Поиск по имени..."
        style="min-width: 240px"
      >
        <template #append>
          <q-icon name="search" />
        </template>
      </q-input>
    </div>

    <q-table
      title="Список студентов"
      :rows="filteredStudents"
      :columns="columns"
      row-key="id"
      no-data-label="Студенты не найдены"
      flat
      bordered
    >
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
            dense
            color="primary"
            icon="visibility"
            label="Подробнее"
            :to="{ name: 'student', params: { id: props.row.id } }"
          />
        </q-td>
      </template>
    </q-table>
  </q-page>
</template>
