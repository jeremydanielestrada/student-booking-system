<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BOOKING_DURATIONS_MINUTES, type BookingDurationMinutes } from '@/lib/constants'

defineProps<{
  modelValue: BookingDurationMinutes
}>()

const emit = defineEmits<{
  'update:modelValue': [duration: BookingDurationMinutes]
}>()

const durations = BOOKING_DURATIONS_MINUTES
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader>
      <CardTitle>Class duration</CardTitle>
      <CardDescription>Choose how long your lesson will be.</CardDescription>
    </CardHeader>
    <CardContent>
      <div role="group" aria-label="Class duration" class="flex flex-wrap gap-3">
        <Button
          v-for="duration in durations"
          :key="duration"
          type="button"
          :variant="modelValue === duration ? 'default' : 'outline'"
          :aria-pressed="modelValue === duration"
          :aria-label="`${duration} minute class`"
          class="transition-smooth"
          @click="emit('update:modelValue', duration)"
        >
          {{ duration }} mins
        </Button>
      </div>
    </CardContent>
  </Card>
</template>
