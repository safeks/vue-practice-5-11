<script setup>
import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'
import BookDialog from '../components/BookDialog.vue'

const $q = useQuasar()

const books = useLocalStorage('books-s5', [
  { id: 1, title: 'Чистый код', genre: 'Программирование', pages: 464, read: true },
  { id: 2, title: 'Вы не знаете JS', genre: 'Программирование', pages: 278, read: false },
  { id: 3, title: 'Дюна', genre: 'Фантастика', pages: 704, read: true },
  { id: 4, title: '1984', genre: 'Антиутопия', pages: 320, read: false },
])

const columns = [
  { name: 'title', label: 'Название', field: 'title', align: 'left', sortable: true },
  { name: 'genre', label: 'Жанр', field: 'genre', align: 'left', sortable: true },
  { name: 'pages', label: 'Страниц', field: 'pages', align: 'center', sortable: true },
  { name: 'read', label: 'Прочитана', field: 'read', align: 'center', sortable: true },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

const filter = ref('')
const pagination = ref({
  sortBy: 'title',
  descending: false,
  page: 1,
  rowsPerPage: 5,
})

const readCount = computed(() => books.value.filter((b) => b.read).length)

const dialogOpen = ref(false)
const editing = ref(null)

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}

function onSave({ title, genre, pages, read }) {
  if (editing.value) {
    editing.value.title = title
    editing.value.genre = genre
    editing.value.pages = pages
    editing.value.read = read
    $q.notify({ type: 'positive', message: 'Книга обновлена', position: 'top-right' })
  } else {
    const nextId = books.value.reduce((m, b) => Math.max(m, b.id), 0) + 1
    books.value.push({ id: nextId, title, genre, pages, read })
    $q.notify({
      type: 'positive',
      message: `Книга «${title}» добавлена`,
      position: 'top-right',
    })
  }
}

function toggleRead(row, val) {
  row.read = val
  $q.notify({
    type: 'info',
    message: val ? `«${row.title}» отмечена прочитанной` : `«${row.title}» не прочитана`,
    position: 'top-right',
    timeout: 1800,
  })
}

function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление книги',
    message: `Удалить книгу «${row.title}»?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    books.value = books.value.filter((b) => b.id !== row.id)
    $q.notify({ type: 'info', message: 'Книга удалена', position: 'top-right' })
  })
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <div class="text-h5">Каталог книг</div>
      <q-space />
      <q-badge color="secondary" class="q-pa-sm">
        Прочитано: {{ readCount }} из {{ books.length }}
      </q-badge>
    </div>

    <q-table
      title="Книги"
      :rows="books"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      no-data-label="Книг нет"
      flat
      bordered
    >
      <template #top-right>
        <q-input
          v-model="filter"
          dense
          outlined
          debounce="300"
          placeholder="Поиск"
          class="q-mr-sm"
        >
          <template #append>
            <q-icon name="search" />
          </template>
        </q-input>
        <q-btn color="primary" icon="add" label="Добавить" @click="openAdd" />
      </template>

      <template #body-cell-read="props">
        <q-td :props="props">
          <q-checkbox
            :model-value="props.row.read"
            @update:model-value="(val) => toggleRead(props.row, val)"
          />
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            dense
            color="primary"
            icon="edit"
            aria-label="Редактировать"
            @click="openEdit(props.row)"
          />
          <q-btn
            flat
            round
            dense
            color="negative"
            icon="delete"
            aria-label="Удалить"
            @click="confirmDelete(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <BookDialog v-model="dialogOpen" :book="editing" @save="onSave" />
  </q-page>
</template>
