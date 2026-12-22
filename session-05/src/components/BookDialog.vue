<script setup>
import { reactive, watch } from 'vue'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  book: { type: Object, default: null },
})

const emit = defineEmits(['save'])

const form = reactive({
  title: '',
  genre: '',
  pages: '',
  read: false,
})

watch(show, (isOpen) => {
  if (!isOpen) return
  form.title = props.book ? props.book.title : ''
  form.genre = props.book ? props.book.genre : ''
  form.pages = props.book ? props.book.pages : ''
  form.read = props.book ? Boolean(props.book.read) : false
})

const titleRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа',
]

const genreRules = [
  (val) => (val && val.trim().length >= 2) || 'Укажите жанр',
]

const pagesRules = [
  (val) => (val !== '' && val !== null) || 'Введите количество страниц',
  (val) => {
    const num = Number(val)
    return (!Number.isNaN(num) && num >= 1 && num <= 10000) || 'От 1 до 10000 страниц'
  },
]

function onSubmit() {
  emit('save', {
    title: form.title.trim(),
    genre: form.genre.trim(),
    pages: Number(form.pages),
    read: form.read,
  })
  show.value = false
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 340px">
      <q-card-section>
        <div class="text-h6">
          {{ book ? 'Редактирование книги' : 'Новая книга' }}
        </div>
      </q-card-section>

      <q-form @submit="onSubmit">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="form.title"
            label="Название"
            outlined
            autofocus
            :rules="titleRules"
          />
          <q-input
            v-model="form.genre"
            label="Жанр"
            outlined
            :rules="genreRules"
          />
          <q-input
            v-model="form.pages"
            label="Страниц"
            type="number"
            outlined
            :rules="pagesRules"
          />
          <q-checkbox v-model="form.read" label="Прочитана" />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Отмена" v-close-popup />
          <q-btn color="primary" label="Сохранить" type="submit" />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>
