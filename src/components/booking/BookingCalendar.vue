<script setup lang="ts">
import type { DateValue } from 'reka-ui'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

defineProps<{
  date: DateValue | undefined
  minimumDate: DateValue
  disabled: boolean
}>()

const emit = defineEmits<{
  'update:date': [date: DateValue | undefined]
}>()
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader>
      <CardTitle>Choose a date</CardTitle>
      <CardDescription>Select a day to see available lesson times.</CardDescription>
    </CardHeader>
    <CardContent class="flex justify-center">
      <Calendar
        :model-value="date"
        :min-value="minimumDate"
        :disabled="disabled"
        layout="month-and-year"
        @update:model-value="emit('update:date', $event)"
      />
    </CardContent>
  </Card>
</template>
