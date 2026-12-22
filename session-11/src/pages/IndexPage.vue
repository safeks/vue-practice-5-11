<script setup>
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '../stores/students'
import { enrollmentLabel, enrollmentColor } from '../constants'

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
    <div class="row items-center q-mb-md">
      <div class="text-h5">Обзор успеваемости</div>
      <q-space />
      <q-btn color="primary" icon="table_chart" label="К списку" :to="{ name: 'students' }" />
    </div>

    <q-spinner v-if="loading" color="primary" size="40px" />
    <div v-else-if="!loaded" class="text-subtitle1">Данные ещё не загружены.</div>
    <div v-else>
      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption">Всего студентов</div>
              <div class="text-h4 text-primary">{{ total }}</div>
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption">Средний балл</div>
              <div class="text-h4">{{ average }}</div>
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption">Сдали</div>
              <div class="text-h4 text-positive">{{ passedCount }}</div>
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption">Не сдали</div>
              <div class="text-h4 text-negative">{{ failedCount }}</div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <q-card flat bordered class="q-mb-md">
        <q-card-section class="row items-center">
          <q-icon name="emoji_events" color="amber-8" size="md" class="q-mr-md" />
          <div>
            <div class="text-caption">Лучший студент</div>
            <div class="text-subtitle1 text-weight-medium" v-if="bestStudent">
              {{ bestStudent.name }} — {{ bestStudent.grade }} баллов ({{ bestStudent.group }})
            </div>
            <div v-else>—</div>
          </div>
        </q-card-section>
      </q-card>

      <div class="row q-col-gutter-md">
        <div
          v-for="student in students"
          :key="student.id"
          class="col-12 col-sm-6 col-lg-4"
        >
          <q-card
            flat
            bordered
            class="cursor-pointer"
            @click="$router.push({ name: 'student', params: { id: student.id } })"
          >
            <q-card-section>
              <div class="row items-center no-wrap">
                <div class="text-subtitle1 text-weight-medium ellipsis">
                  {{ student.name }}
                </div>
                <q-space />
                <q-badge color="primary" :label="student.grade" />
              </div>
              <div class="row items-center q-mt-xs q-gutter-xs">
                <span class="text-caption">{{ student.group || 'Без группы' }}</span>
                <q-badge :color="enrollmentColor(student.status)">
                  {{ enrollmentLabel(student.status) }}
                </q-badge>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>
