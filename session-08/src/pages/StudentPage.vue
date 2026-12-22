<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import { PASS_GRADE } from '../constants'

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
    <q-card v-else-if="student" flat bordered style="max-width: 480px">
      <q-card-section>
        <div class="text-h5 q-mb-sm">{{ student.name }}</div>
        <p class="q-mb-xs">ID: {{ student.id }}</p>
        <p class="q-mb-sm">Оценка: {{ student.grade }}</p>
        <q-badge :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'">
          {{ student.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' }}
        </q-badge>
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
