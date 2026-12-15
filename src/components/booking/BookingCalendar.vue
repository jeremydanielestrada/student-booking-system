<script setup lang="ts">
import type { DateValue } from 'reka-ui'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const props = defineProps<{
  date: DateValue | undefined
  placeholder: DateValue | undefined
  minimumDate: DateValue
  disabled: boolean
  timeOffError: string | null
  getTimeOffReasons: (date: DateValue) => string[]
  getAvailableSlotCount: (date: DateValue) => number
}>()

const emit = defineEmits<{
  'update:date': [date: DateValue | undefined]
  'update:placeholder': [month: DateValue]
}>()

function getDayAriaLabel(date: DateValue): string {
  const count = props.getAvailableSlotCount(date)
  const reasons = props.getTimeOffReasons(date)
  const labels: string[] = []

  if (count) labels.push(`${count} available ${count === 1 ? 'slot' : 'slots'}`)
  if (reasons.length) labels.push(`Teacher time off: ${reasons.join('; ')}`)

  return labels.join('. ')
}
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader class="px-2 min-[360px]:px-3 sm:px-6">
      <CardTitle>Choose a date</CardTitle>
      <CardDescription>Select a day to see available lesson times.</CardDescription>
    </CardHeader>
    <CardContent class="flex flex-col items-center gap-3 px-2 min-[360px]:px-3 sm:px-6">
      <p v-if="timeOffError" role="alert" class="max-w-sm text-center text-sm text-destructive">
        Teacher time-off details could not be loaded: {{ timeOffError }}
      </p>
      <TooltipProvider>
        <Calendar
          class="p-1 min-[360px]:p-2 sm:w-full sm:p-3"
          :model-value="date"
          :placeholder="placeholder"
          :min-value="minimumDate"
          :disabled="disabled"
          layout="month-and-year"
          @update:model-value="emit('update:date', $event)"
          @update:placeholder="emit('update:placeholder', $event)"
        >
          <template #day="{ day, dayValue }">
            <Tooltip v-if="getTimeOffReasons(day).length || getAvailableSlotCount(day) > 0">
              <TooltipTrigger as-child>
                <span
                  class="relative inline-flex size-8 items-center justify-center"
                  :aria-label="getDayAriaLabel(day)"
                >
                  {{ dayValue }}
                  <span class="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-0.5">
                    <span
                      v-if="getAvailableSlotCount(day) > 0"
                      aria-hidden="true"
                      class="size-1 rounded-full bg-status-completed"
                    />
                    <span
                      v-if="getTimeOffReasons(day).length"
                      aria-hidden="true"
                      class="size-1 rounded-full bg-destructive"
                    />
                  </span>
                </span>
              </TooltipTrigger>
              <TooltipContent class="max-w-56 whitespace-normal">
                <p v-if="getAvailableSlotCount(day) > 0">
                  {{ getAvailableSlotCount(day) }} available
                  {{ getAvailableSlotCount(day) === 1 ? 'slot' : 'slots' }}
                </p>
                <p v-for="reason in getTimeOffReasons(day)" :key="`${day.toString()}-${reason}`">
                  {{ reason }}
                </p>
              </TooltipContent>
            </Tooltip>
            <span v-else>{{ dayValue }}</span>
          </template>
        </Calendar>
      </TooltipProvider>
      <div class="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
        <span class="inline-flex items-center gap-1.5">
          <span aria-hidden="true" class="size-1.5 rounded-full bg-status-completed" />
          Available slots
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span aria-hidden="true" class="size-1.5 rounded-full bg-destructive" />
          Teacher time off
        </span>
      </div>
    </CardContent>
  </Card>
</template>
