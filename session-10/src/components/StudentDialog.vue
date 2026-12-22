<script setup>
import { ref, reactive, watch } from 'vue'
import { useQuasar } from 'quasar'
import {
  GROUP_OPTIONS,
  ENROLLMENT_STATUS_OPTIONS,
  enrollmentLabel,
  enrollmentColor,
} from '../constants'

const $q = useQuasar()
const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  student: { type: Object, default: null },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['save'])

const step = ref(1)
const step1Form = ref(null)
const step2Form = ref(null)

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
  step.value = 1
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

async function nextFromStep1() {
  const valid = await step1Form.value?.validate()
  if (valid) step.value = 2
}

async function nextFromStep2() {
  const valid = await step2Form.value?.validate()
  if (valid) step.value = 3
}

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
    <q-card style="width: 600px; max-width: 95vw">
      <q-card-section class="row items-center">
        <div class="text-h6">
          {{ student ? 'Редактирование студента' : 'Новый студент' }}
        </div>
        <q-space />
        <q-btn flat round dense icon="close" v-close-popup :disable="saving" />
      </q-card-section>

      <q-separator />

      <q-stepper
        v-model="step"
        :vertical="$q.screen.lt.sm"
        color="primary"
        animated
        flat
      >
        <q-step :name="1" title="Личные данные" icon="person" :done="step > 1">
          <q-form ref="step1Form" @submit.prevent="nextFromStep1" class="q-gutter-md">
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
            <q-stepper-navigation>
              <q-btn color="primary" label="Далее" type="submit" :disable="saving" />
              <q-btn flat label="Отмена" v-close-popup class="q-ml-sm" :disable="saving" />
            </q-stepper-navigation>
          </q-form>
        </q-step>

        <q-step :name="2" title="Учебные данные" icon="school" :done="step > 2">
          <q-form ref="step2Form" @submit.prevent="nextFromStep2" class="q-gutter-md">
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
              <div class="text-caption q-mb-xs">Статус обучения</div>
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

            <q-stepper-navigation>
              <q-btn color="primary" label="Далее" type="submit" :disable="saving" />
              <q-btn flat label="Назад" class="q-ml-sm" @click="step = 1" :disable="saving" />
            </q-stepper-navigation>
          </q-form>
        </q-step>

        <q-step :name="3" title="Подтверждение" icon="check">
          <q-list bordered separator class="rounded-borders">
            <q-item>
              <q-item-section>Имя</q-item-section>
              <q-item-section side class="text-weight-medium">{{ form.name }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Оценка</q-item-section>
              <q-item-section side class="text-weight-medium">{{ form.grade }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Группа</q-item-section>
              <q-item-section side class="text-weight-medium">{{ form.group }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Дата поступления</q-item-section>
              <q-item-section side class="text-weight-medium">
                {{ form.enrollmentDate }}
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Статус обучения</q-item-section>
              <q-item-section side>
                <q-badge :color="enrollmentColor(form.status)">
                  {{ enrollmentLabel(form.status) }}
                </q-badge>
              </q-item-section>
            </q-item>
            <q-item v-if="form.status === 'leave'">
              <q-item-section>Окончание академ. отпуска</q-item-section>
              <q-item-section side class="text-weight-medium">
                {{ form.leaveEndDate }}
              </q-item-section>
            </q-item>
            <q-item v-if="form.status === 'expelled'">
              <q-item-section>Причина отчисления</q-item-section>
              <q-item-section side class="text-weight-medium">
                {{ form.expelledReason }}
              </q-item-section>
            </q-item>
          </q-list>

          <q-stepper-navigation>
            <q-btn
              color="positive"
              label="Сохранить"
              :loading="saving"
              :disable="saving"
              @click="onSubmit"
            />
            <q-btn flat label="Назад" class="q-ml-sm" @click="step = 2" :disable="saving" />
          </q-stepper-navigation>
        </q-step>
      </q-stepper>
    </q-card>
  </q-dialog>
</template>
