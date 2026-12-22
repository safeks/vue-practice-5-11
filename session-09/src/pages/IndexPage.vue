<script setup>
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const {
  students,
  total,
  average,
  passedCount,
  failedCount,
  bestStudent,
  loading,
  loaded,
} = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <h4 class="q-mt-none">Управление студентами</h4>

    <q-spinner v-if="loading" color="primary" size="40px" />
    <div v-else-if="!loaded" class="text-grey-7">Данные ещё не загружены.</div>
    <div v-else>
      <q-card flat bordered class="q-mb-md">
        <q-card-section class="q-gutter-xs">
          <div>Всего студентов: <strong>{{ total }}</strong></div>
          <div>Средний балл: <strong>{{ average }}</strong></div>
          <div>Сдали: <strong class="text-positive">{{ passedCount }}</strong></div>
          <div>Не сдали: <strong class="text-negative">{{ failedCount }}</strong></div>
          <div>
            Лучший студент:
            <strong v-if="bestStudent">
              {{ bestStudent.name }} ({{ bestStudent.grade }})
            </strong>
            <span v-else>—</span>
          </div>
        </q-card-section>
      </q-card>

      <q-list bordered separator>
        <q-item
          v-for="student in students"
          :key="student.id"
          clickable
          v-ripple
          :to="{ name: 'student', params: { id: student.id } }"
        >
          <q-item-section>
            <q-item-label>{{ student.name }}</q-item-label>
            <q-item-label caption>{{ student.group }}</q-item-label>
          </q-item-section>
          <q-item-section side>{{ student.grade }}</q-item-section>
        </q-item>
        <q-item v-if="!students.length">
          <q-item-section class="text-grey">Студентов нет</q-item-section>
        </q-item>
      </q-list>

      <q-btn
        class="q-mt-md"
        color="primary"
        label="К таблице"
        :to="{ name: 'students' }"
      />
    </div>
  </q-page>
</template>
