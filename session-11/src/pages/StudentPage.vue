<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import { PASS_GRADE, enrollmentLabel, enrollmentColor } from '../constants'

const VALID_TABS = ['info', 'grades', 'history']

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const store = useStudentsStore()

const tab = ref('info')
const localHistory = ref([])

function syncTabFromQuery() {
  const queryTab = String(route.query.tab || '')
  tab.value = VALID_TABS.includes(queryTab) ? queryTab : 'info'
}

onMounted(() => {
  syncTabFromQuery()
})

watch(
  () => route.query.tab,
  () => {
    syncTabFromQuery()
  }
)

watch(tab, (newTab) => {
  if (route.query.tab !== newTab) {
    router.replace({ query: { ...route.query, tab: newTab } })
  }
})

const studentId = computed(() => Number(route.params.id))
const student = computed(
  () => store.students.find((s) => s.id === studentId.value) || null
)

const historyEntries = computed(() => {
  if (!student.value) return []
  const base = [
    {
      date: student.value.enrollmentDate || '2024-09-01',
      title: 'Зачисление студента',
      detail: `Группа ${student.value.group || 'не указана'}`,
      icon: 'school',
    },
    {
      date: '2025-01-20',
      title: 'Промежуточная аттестация',
      detail: `Текущий статус обучения: ${enrollmentLabel(student.value.status)}`,
      icon: 'assignment',
    },
    {
      date: '2025-05-15',
      title: 'Обновление успеваемости',
      detail: `Текущая оценка: ${student.value.grade} баллов`,
      icon: 'grade',
    },
  ]
  return [...localHistory.value, ...base]
})

async function onBoostGrade() {
  if (!student.value) return
  const prev = student.value.grade
  const ok = await store.boostGrade(student.value.id, 5)
  if (ok) {
    localHistory.value.unshift({
      date: new Date().toISOString().slice(0, 10),
      title: 'Повышение оценки',
      detail: `Оценка изменена: ${prev} → ${student.value.grade}`,
      icon: 'trending_up',
    })
  }
  $q.notify({
    type: ok ? 'positive' : 'negative',
    message: ok
      ? `Оценка обновлена: ${student.value.grade}`
      : store.error || 'Не удалось обновить оценку',
  })
}
</script>

<template>
  <q-page padding>
    <q-btn
      flat
      icon="arrow_back"
      label="Назад к списку"
      :to="{ name: 'students' }"
      class="q-mb-md"
    />

    <q-spinner v-if="store.loading" color="primary" size="40px" />
    <div v-else-if="!store.loaded" class="text-subtitle1">
      Данные ещё не загружены.
    </div>

    <q-card v-else-if="student" flat bordered style="max-width: 720px">
      <q-card-section class="row items-center">
        <div>
          <div class="text-h5">{{ student.name }}</div>
          <div class="text-caption">ID: {{ student.id }} · {{ student.group || 'Без группы' }}</div>
        </div>
        <q-space />
        <q-badge :color="enrollmentColor(student.status)" class="q-pa-sm">
          {{ enrollmentLabel(student.status) }}
        </q-badge>
      </q-card-section>

      <q-tabs v-model="tab" dense align="justify" active-color="primary" indicator-color="primary">
        <q-tab name="info" icon="person" label="Информация" />
        <q-tab name="grades" icon="grade" label="Оценки" />
        <q-tab name="history" icon="history" label="История изменений" />
      </q-tabs>

      <q-separator />

      <q-tab-panels v-model="tab" animated>
        <q-tab-panel name="info" class="q-gutter-sm">
          <div class="text-subtitle1">Группа: <strong>{{ student.group || '—' }}</strong></div>
          <div class="text-subtitle1">
            Дата поступления: <strong>{{ student.enrollmentDate || '—' }}</strong>
          </div>
          <div>
            Статус обучения:
            <q-badge :color="enrollmentColor(student.status)">
              {{ enrollmentLabel(student.status) }}
            </q-badge>
          </div>
          <div
            v-if="student.status === 'leave' && student.leaveEndDate"
            class="text-caption text-warning"
          >
            Окончание академического отпуска: {{ student.leaveEndDate }}
          </div>
          <div
            v-if="student.status === 'expelled' && student.expelledReason"
            class="text-caption text-negative"
          >
            Причина отчисления: {{ student.expelledReason }}
          </div>
        </q-tab-panel>

        <q-tab-panel name="grades" class="q-gutter-md">
          <div class="row items-center q-gutter-sm">
            <div class="text-h6">Текущая оценка: {{ student.grade }} / 100</div>
            <q-badge :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'">
              {{ student.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' }}
            </q-badge>
          </div>
          <q-linear-progress
            size="16px"
            :value="student.grade / 100"
            :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'"
            rounded
          />
          <div>
            <q-btn
              color="primary"
              icon="trending_up"
              label="Повысить оценку на 5"
              :loading="store.saving"
              :disable="store.busy || student.grade >= 100"
              @click="onBoostGrade"
            />
          </div>
        </q-tab-panel>

        <q-tab-panel name="history">
          <q-list separator>
            <q-item v-for="(entry, idx) in historyEntries" :key="idx">
              <q-item-section avatar>
                <q-icon :name="entry.icon" color="primary" />
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ entry.title }}</q-item-label>
                <q-item-label caption>{{ entry.detail }}</q-item-label>
              </q-item-section>
              <q-item-section side top>
                <q-item-label caption>{{ entry.date }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <q-banner v-else class="bg-negative text-white" rounded>
      Студент с ID {{ route.params.id }} не найден.
    </q-banner>
  </q-page>
</template>
