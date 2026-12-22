<script setup>
</script>

<template>
  <q-page class="q-pa-md">
    <h4 class="q-mt-none">О проекте</h4>
    <q-card flat bordered class="q-mb-md" style="max-width: 640px">
      <q-card-section>
        <p class="q-mb-sm">
          Учебное SPA-приложение «Управление студентами», созданное на Vue 3, Vue Router и Quasar
          Framework в рамках Занятия 6.
        </p>
        <p class="q-mb-none">
          Поддерживает навигацию между страницами без перезагрузки, поиск студентов по имени,
          просмотр карточки студента с параметром маршрута <code>:id</code>, переходы между
          соседними записями и автоматическое перенаправление при некорректном ID.
        </p>
      </q-card-section>
    </q-card>
    <q-btn label="На главную" color="primary" icon="home" to="/" />
  </q-page>
</template>
