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

function onBoostGrade() {
  if (!student.value) return
  store.boostGrade(student.value.id, 5)
  $q.notify({
    type: 'positive',
    message: `Оценка повышена до ${student.value.grade}`,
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

    <q-card v-if="student" flat bordered style="max-width: 480px">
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
          :disable="student.grade >= 100"
          @click="onBoostGrade"
        />
      </q-card-actions>
    </q-card>

    <q-banner v-else class="bg-negative text-white" rounded>
      Студент с ID {{ route.params.id }} не найден.
    </q-banner>
  </q-page>
</template>
