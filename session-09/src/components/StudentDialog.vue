<script setup>
import { reactive, watch } from 'vue'
import { GROUP_OPTIONS, ENROLLMENT_STATUS_OPTIONS } from '../constants'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  student: { type: Object, default: null },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['save'])

const form = reactive({
  name: '',
  grade: '',
  group: '',
  enrollmentDate: '',
  status: 'active',
  expelledReason: '',
  leaveEndDate: '',
})

function syncForm(student) {
  Object.assign(form, {
    name: student?.name ?? '',
    grade: student?.grade ?? '',
    group: student?.group ?? '',
    enrollmentDate: student?.enrollmentDate ?? '',
    status: student?.status ?? 'active',
    expelledReason: student?.expelledReason ?? '',
    leaveEndDate: student?.leaveEndDate ?? '',
  })
}

watch(
  [() => props.student, show],
  ([student, isOpen]) => {
    if (isOpen) {
      syncForm(student)
    }
  },
  { immediate: true }
)

const nameRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа',
]

const gradeRules = [
  (val) => (val !== '' && val !== null) || 'Введите оценку',
  (val) => {
    const num = Number(val)
    return (!Number.isNaN(num) && num >= 0 && num <= 100) || 'Оценка от 0 до 100'
  },
]

const groupRules = [(val) => !!val || 'Выберите группу']

const enrollmentDateRules = [
  (val) => !!val || 'Укажите дату поступления',
  (val) => {
    if (!val) return true
    return new Date(val) <= new Date() || 'Дата не может быть в будущем'
  },
]

const expelledReasonRules = [
  (val) => {
    if (form.status !== 'expelled') return true
    return (val && val.trim().length > 0) || 'Укажите причину отчисления'
  },
]

const leaveEndDateRules = [
  (val) => {
    if (form.status !== 'leave') return true
    return !!val || 'Укажите дату окончания академического отпуска'
  },
  (val) => {
    if (form.status !== 'leave' || !val || !form.enrollmentDate) return true
    return (
      new Date(val) >= new Date(form.enrollmentDate) ||
      'Дата окончания не может быть раньше даты поступления'
    )
  },
]

function onSubmit() {
  if (props.saving) return
  emit('save', {
    name: form.name.trim(),
    grade: Number(form.grade),
    group: form.group,
    enrollmentDate: form.enrollmentDate,
    status: form.status,
    expelledReason: form.status === 'expelled' ? form.expelledReason.trim() : '',
    leaveEndDate: form.status === 'leave' ? form.leaveEndDate : '',
  })
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 400px; max-width: 92vw">
      <q-card-section>
        <div class="text-h6">
          {{ student ? 'Редактирование студента' : 'Новый студент' }}
        </div>
      </q-card-section>

      <q-form @submit="onSubmit">
        <q-card-section class="q-gutter-md">
          <q-input
            v-model="form.name"
            label="Имя *"
            outlined
            autofocus
            :disable="saving"
            :rules="nameRules"
          />

          <q-input
            v-model="form.grade"
            label="Оценка (0–100) *"
            type="number"
            outlined
            :disable="saving"
            :rules="gradeRules"
          />

          <q-select
            v-model="form.group"
            :options="GROUP_OPTIONS"
            label="Группа *"
            outlined
            emit-value
            map-options
            :disable="saving"
            :rules="groupRules"
          />

          <q-input
            v-model="form.enrollmentDate"
            label="Дата поступления *"
            outlined
            :disable="saving"
            :rules="enrollmentDateRules"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="form.enrollmentDate" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Закрыть" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <div>
            <div class="text-caption text-grey-7 q-mb-xs">Статус обучения</div>
            <q-option-group
              v-model="form.status"
              :options="ENROLLMENT_STATUS_OPTIONS"
              color="primary"
              inline
              :disable="saving"
            />
          </div>

          <q-input
            v-if="form.status === 'leave'"
            v-model="form.leaveEndDate"
            label="Дата окончания академического отпуска *"
            outlined
            :disable="saving"
            :rules="leaveEndDateRules"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="form.leaveEndDate" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Закрыть" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <q-input
            v-if="form.status === 'expelled'"
            v-model="form.expelledReason"
            label="Причина отчисления *"
            outlined
            :disable="saving"
            :rules="expelledReasonRules"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Отмена" v-close-popup :disable="saving" />
          <q-btn
            color="primary"
            label="Сохранить"
            type="submit"
            :loading="saving"
            :disable="saving"
          />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>
