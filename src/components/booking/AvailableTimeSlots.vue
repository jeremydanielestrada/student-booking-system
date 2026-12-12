<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { BookingSlot } from '@/composables/useBookingSlots'

defineProps<{
  slots: BookingSlot[]
  selectedDateLabel: string
  loading: boolean
  error: string | null
  durationMinutes: number
}>()

const emit = defineEmits<{
  select: [slot: BookingSlot]
}>()
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader>
      <CardTitle>Available times</CardTitle>
      <CardDescription>{{ selectedDateLabel }}</CardDescription>
    </CardHeader>
    <CardContent>
      <p v-if="loading" role="status" class="py-4 text-sm text-muted-foreground">
        Checking availability…
      </p>
      <p v-else-if="error" class="py-4 text-sm text-muted-foreground">
        Available times could not be loaded.
      </p>
      <div v-else-if="slots.length === 0" class="py-4 text-sm leading-6 text-muted-foreground">
        No available times on this date. Try another day.
      </div>
      <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
        <Button
          v-for="slot in slots"
          :key="slot.startAt"
          type="button"
          variant="outline"
          class="transition-smooth"
          @click="emit('select', slot)"
        >
          {{ slot.label }}
        </Button>
      </div>
      <p class="mt-4 text-xs text-muted-foreground">
        Each lesson is {{ durationMinutes }} minutes.
      </p>
    </CardContent>
  </Card>
</template>
