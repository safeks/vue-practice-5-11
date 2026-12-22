<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from 'stores/auth'
import { API_URL } from '../constants'

const MAX_ATTEMPTS = 3
const LOCK_SECONDS = 10

const username = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)
const failedAttempts = ref(0)
const lockRemaining = ref(0)

const isLocked = computed(() => lockRemaining.value > 0)

let lockTimer = null

function startLockout() {
  lockRemaining.value = LOCK_SECONDS
  clearInterval(lockTimer)
  lockTimer = setInterval(() => {
    lockRemaining.value -= 1
    if (lockRemaining.value <= 0) {
      clearInterval(lockTimer)
      lockTimer = null
      failedAttempts.value = 0
    }
  }, 1000)
}

onBeforeUnmount(() => {
  clearInterval(lockTimer)
})

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

async function onSubmit() {
  if (isLocked.value) return
  errorMessage.value = ''
  loading.value = true
  try {
    await auth.login(username.value.trim(), password.value)
    failedAttempts.value = 0
    const redirectTo = route.query.redirect || '/students'
    router.push(redirectTo)
  } catch (err) {
    errorMessage.value = err.message
    failedAttempts.value += 1
    if (failedAttempts.value >= MAX_ATTEMPTS) {
      startLockout()
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <q-page class="flex flex-center q-pa-md">
    <q-card bordered style="width: 380px; max-width: 100%">
      <q-card-section>
        <div class="text-h6">Вход в систему</div>
        <div class="text-caption">
          Учебный вход: логин <code>teacher</code>, пароль <code>12345</code>
        </div>
        <div class="text-caption q-mt-xs">
          API: <code>{{ API_URL === 'demo' ? 'Демо-режим (GitHub Pages)' : API_URL }}</code>
        </div>
      </q-card-section>

      <q-form @submit="onSubmit" class="q-gutter-md q-pa-md">
        <q-input
          v-model="username"
          label="Логин"
          outlined
          :disable="loading || isLocked"
          :rules="[(v) => !!v || 'Введите логин']"
        />
        <q-input
          v-model="password"
          label="Пароль"
          type="password"
          outlined
          :disable="loading || isLocked"
          :rules="[(v) => !!v || 'Введите пароль']"
        />

        <q-banner v-if="errorMessage" dense rounded class="bg-negative text-white">
          {{ errorMessage }}
        </q-banner>
        <q-banner v-if="isLocked" dense rounded class="bg-warning text-dark">
          Слишком много неудачных попыток. Повторная попытка через {{ lockRemaining }} с.
        </q-banner>

        <q-btn
          :label="isLocked ? `Подождите (${lockRemaining} с)` : 'Войти'"
          type="submit"
          color="primary"
          class="full-width"
          :loading="loading"
          :disable="isLocked"
        />
      </q-form>
    </q-card>
  </q-page>
</template>
