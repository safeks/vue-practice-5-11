<script setup>
import { computed, watch, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { students, PASS_GRADE } from '../data/students'

const route = useRoute()
const router = useRouter()

const studentId = computed(() => Number(route.params.id))

const currentIndex = computed(() =>
  students.findIndex((s) => s.id === studentId.value)
)

const student = computed(() =>
  currentIndex.value !== -1 ? students[currentIndex.value] : null
)

const prevStudent = computed(() =>
  currentIndex.value > 0 ? students[currentIndex.value - 1] : null
)

const nextStudent = computed(() =>
  currentIndex.value !== -1 && currentIndex.value < students.length - 1
    ? students[currentIndex.value + 1]
    : null
)

const statusText = computed(() =>
  student.value && student.value.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'
)

let redirectTimer = null

function clearRedirectTimer() {
  if (redirectTimer !== null) {
    clearTimeout(redirectTimer)
    redirectTimer = null
  }
}

watch(
  student,
  (found) => {
    clearRedirectTimer()
    if (!found) {
      redirectTimer = setTimeout(() => {
        router.push('/students')
      }, 3000)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  clearRedirectTimer()
})

function goToList() {
  clearRedirectTimer()
  router.push('/students')
}

function goToStudent(id) {
  router.push({ name: 'student', params: { id } })
}
</script>

<template>
  <q-page class="q-pa-md">
    <q-btn
      flat
      icon="arrow_back"
      label="Назад к списку"
      class="q-mb-md"
      @click="goToList"
    />

    <div v-if="student">
      <q-card flat bordered style="max-width: 520px">
        <q-card-section>
          <div class="text-h5 q-mb-sm">{{ student.name }}</div>
          <div class="q-mb-sm">ID: {{ student.id }}</div>
          <div class="q-mb-sm">
            <q-chip color="primary" text-color="white">
              Оценка: {{ student.grade }}
            </q-chip>
            <q-badge
              class="q-ml-sm q-pa-sm"
              :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'"
            >
              {{ statusText }}
            </q-badge>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="between">
          <q-btn
            flat
            color="primary"
            icon="chevron_left"
            label="Предыдущий"
            :disable="!prevStudent"
            @click="prevStudent && goToStudent(prevStudent.id)"
          />
          <q-btn
            flat
            color="primary"
            icon-right="chevron_right"
            label="Следующий"
            :disable="!nextStudent"
            @click="nextStudent && goToStudent(nextStudent.id)"
          />
        </q-card-actions>
      </q-card>
    </div>

    <q-banner v-else class="bg-negative text-white" rounded>
      Студент с ID «{{ route.params.id }}» не найден. Вы будете автоматически
      перенаправлены к списку через 3 секунды…
    </q-banner>
  </q-page>
</template>
