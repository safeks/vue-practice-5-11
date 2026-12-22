<script setup>
import { API_URL } from '../constants'
</script>

<template>
  <q-page padding>
    <h4 class="q-mt-none">О проекте — Student Management System</h4>
    <q-card flat bordered class="q-mb-md" style="max-width: 720px">
      <q-card-section class="q-gutter-sm">
        <p class="q-mb-none">
          Итоговое SPA-приложение курса Vue 3 + Quasar Framework + Vue Router + Pinia + Axios.
        </p>
        <div>
          <strong>Текущий режим API:</strong>
          <code>{{ API_URL === 'demo' ? 'Демо-адаптер Axios (GitHub Pages)' : API_URL }}</code>
        </div>
        <div>
          <strong>Режим маршрутизации:</strong> <code>createWebHashHistory</code> (совместим с
          GitHub Pages).
        </div>
        <div>
          <strong>Демонстрация без локального сервера:</strong> если JSON Server не запущен,
          приложение корректно отображает понятные сообщения об ошибках вместо «белого экрана».
        </div>
      </q-card-section>
    </q-card>
    <q-btn label="На главную" color="primary" icon="home" to="/" />
  </q-page>
</template>
