<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'

const $q = useQuasar()
const store = useStudentsStore()
const auth = useAuthStore()
const uiStore = useUiStore()
const router = useRouter()
const leftDrawerOpen = ref(false)

const links = [
  { label: 'Главная', icon: 'home', to: '/', exact: true },
  { label: 'Студенты', icon: 'people', to: '/students', exact: false },
  { label: 'О курсе', icon: 'info', to: '/about', exact: false },
]

const themeOptions = [
  { value: 'light', label: 'Светлая', icon: 'light_mode' },
  { value: 'dark', label: 'Тёмная', icon: 'dark_mode' },
  { value: 'auto', label: 'Авто (система)', icon: 'brightness_auto' },
]

const themeIcon = computed(() => {
  if (uiStore.themeMode === 'auto') return 'brightness_auto'
  return $q.dark.isActive ? 'light_mode' : 'dark_mode'
})

function loadIfAuthenticated() {
  if (auth.isAuthenticated && !store.loaded) {
    store.loadStudents()
  }
}

onMounted(() => {
  loadIfAuthenticated()
})

watch(
  () => auth.isAuthenticated,
  (isAuth) => {
    if (isAuth) loadIfAuthenticated()
  }
)

function onLogout() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn
          flat
          round
          icon="menu"
          aria-label="Меню"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />
        <q-toolbar-title class="ellipsis">Управление студентами</q-toolbar-title>

        <!-- Переключатель темы: Светлая / Тёмная / Авто -->
        <q-btn flat round :icon="themeIcon" aria-label="Тема оформления">
          <q-tooltip>Тема оформления</q-tooltip>
          <q-menu>
            <q-list style="min-width: 170px">
              <q-item
                v-for="opt in themeOptions"
                :key="opt.value"
                clickable
                v-close-popup
                :active="uiStore.themeMode === opt.value"
                active-class="text-primary text-weight-bold"
                @click="uiStore.setThemeMode(opt.value)"
              >
                <q-item-section avatar>
                  <q-icon :name="opt.icon" />
                </q-item-section>
                <q-item-section>{{ opt.label }}</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>

        <template v-if="auth.isAuthenticated">
          <div class="row items-center q-mx-sm gt-xs">
            <q-icon name="account_circle" size="sm" class="q-mr-xs" />
            <span>{{ auth.user?.name }}</span>
          </div>
          <q-btn flat icon="logout" :label="$q.screen.gt.xs ? 'Выйти' : ''" @click="onLogout">
            <q-tooltip v-if="$q.screen.xs">Выйти</q-tooltip>
          </q-btn>
        </template>
        <q-btn
          v-else
          flat
          icon="login"
          :label="$q.screen.gt.xs ? 'Войти' : ''"
          :to="{ name: 'login' }"
        />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item-label header>Навигация</q-item-label>
        <q-item
          v-for="link in links"
          :key="link.label"
          clickable
          v-ripple
          :to="link.to"
          :exact="link.exact"
          active-class="text-primary text-weight-bold"
        >
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <q-banner v-if="store.error && auth.isAuthenticated" class="bg-negative text-white">
        {{ store.error }}
        <template #action>
          <q-btn
            flat
            color="white"
            label="Обновить данные"
            :disable="store.busy"
            @click="store.loadStudents()"
          />
        </template>
      </q-banner>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
