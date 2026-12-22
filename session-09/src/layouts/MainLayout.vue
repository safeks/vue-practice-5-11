<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useStudentsStore } from '../stores/students'
import { useAuthStore } from '../stores/auth'

const store = useStudentsStore()
const auth = useAuthStore()
const router = useRouter()
const leftDrawerOpen = ref(false)

const links = [
  { label: 'Главная', icon: 'home', to: '/', exact: true },
  { label: 'Студенты', icon: 'people', to: '/students', exact: false },
  { label: 'О курсе', icon: 'info', to: '/about', exact: false },
]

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
        <q-toolbar-title>Управление студентами</q-toolbar-title>

        <template v-if="auth.isAuthenticated">
          <div class="row items-center q-mr-sm">
            <q-icon name="account_circle" size="sm" class="q-mr-xs" />
            <span>{{ auth.user?.name }}</span>
          </div>
          <q-btn flat icon="logout" label="Выйти" @click="onLogout" />
        </template>
        <q-btn v-else flat icon="login" label="Войти" :to="{ name: 'login' }" />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item
          v-for="link in links"
          :key="link.label"
          clickable
          v-ripple
          :to="link.to"
          :exact="link.exact"
          active-class="bg-green-1 text-primary"
        >
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <q-banner v-if="store.error && auth.isAuthenticated" class="bg-red-1 text-negative">
        {{ store.error }}
        <template #action>
          <q-btn
            flat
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
