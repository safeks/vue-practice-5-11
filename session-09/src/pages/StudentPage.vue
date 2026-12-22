<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import { PASS_GRADE, enrollmentLabel, enrollmentColor } from '../constants'

const route = useRoute()
const $q = useQuasar()
const store = useStudentsStore()

const studentId = computed(() => Number(route.params.id))
const student = computed(
  () => store.students.find((s) => s.id === studentId.value) || null
)

async function onBoostGrade() {
  if (!student.value) return
  const ok = await store.boostGrade(student.value.id, 5)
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
    <div v-else-if="!store.loaded" class="text-grey-7">
      Данные ещё не загружены.
    </div>
    <q-card v-else-if="student" flat bordered style="max-width: 520px">
      <q-card-section class="q-gutter-xs">
        <div class="text-h5 q-mb-sm">{{ student.name }}</div>
        <div>ID: {{ student.id }}</div>
        <div class="text-subtitle1">Группа: {{ student.group || '—' }}</div>
        <div class="text-subtitle1">
          Дата поступления: {{ student.enrollmentDate || '—' }}
        </div>
        <div class="q-mt-sm">
          Оценка: <strong>{{ student.grade }}</strong>
          <q-badge
            class="q-ml-sm"
            :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'"
          >
            {{ student.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' }}
          </q-badge>
        </div>
        <div class="q-mt-sm">
          Статус обучения:
          <q-badge :color="enrollmentColor(student.status)">
            {{ enrollmentLabel(student.status) }}
          </q-badge>
        </div>
        <div
          v-if="student.status === 'leave' && student.leaveEndDate"
          class="text-caption text-orange-9 q-mt-xs"
        >
          Окончание академического отпуска: {{ student.leaveEndDate }}
        </div>
        <div
          v-if="student.status === 'expelled' && student.expelledReason"
          class="text-caption text-negative q-mt-xs"
        >
          Причина отчисления: {{ student.expelledReason }}
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions>
        <q-btn
          color="primary"
          icon="trending_up"
          label="Повысить оценку на 5"
          :loading="store.saving"
          :disable="store.busy || student.grade >= 100"
          @click="onBoostGrade"
        />
      </q-card-actions>
    </q-card>
    <q-banner v-else class="bg-negative text-white" rounded>
      Студент с ID {{ route.params.id }} не найден.
    </q-banner>
  </q-page>
</template>
