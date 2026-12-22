export const PASS_GRADE = 60

export const API_URL = process.env.API_URL || 'http://localhost:3000'

export const GROUP_OPTIONS = [
  { label: 'ИВТ-101', value: 'ИВТ-101' },
  { label: 'ИВТ-102', value: 'ИВТ-102' },
  { label: 'ПИ-201', value: 'ПИ-201' },
  { label: 'ПИ-202', value: 'ПИ-202' },
]

export const ENROLLMENT_STATUS_OPTIONS = [
  { label: 'Активен', value: 'active' },
  { label: 'Академический отпуск', value: 'leave' },
  { label: 'Отчислен', value: 'expelled' },
]

export function enrollmentLabel(status) {
  return (
    {
      active: 'Активен',
      leave: 'Академический отпуск',
      expelled: 'Отчислен',
    }[status] || 'Не указан'
  )
}

export function enrollmentColor(status) {
  return (
    {
      active: 'positive',
      leave: 'warning',
      expelled: 'negative',
    }[status] || 'grey'
  )
}
