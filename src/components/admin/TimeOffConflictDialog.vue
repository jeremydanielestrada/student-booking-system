<script setup lang="ts">
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { TeacherAppointment } from '@/stores/appointments'

defineProps<{
  open: boolean
  conflicts: TeacherAppointment[]
  timezone: string
  saving: boolean
}>()

const emit = defineEmits<{
  'update:open': [open: boolean]
  confirm: []
}>()

function formatRange(startAt: string, endAt: string, timezone: string): string {
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
  })
  const endTimeFormatter = new Intl.DateTimeFormat(undefined, {
    timeStyle: 'short',
    timeZone: timezone,
  })

  return `${dateFormatter.format(new Date(startAt))} – ${endTimeFormatter.format(new Date(endAt))}`
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>This time off overlaps existing appointments</DialogTitle>
        <DialogDescription>
          Adding time off will not cancel or change these bookings. You can proceed and handle them
          separately.
        </DialogDescription>
      </DialogHeader>

      <ul class="max-h-64 space-y-3 overflow-y-auto text-sm">
        <li
          v-for="appointment in conflicts"
          :key="appointment.id"
          class="rounded-md border border-border p-3"
        >
          <p class="font-medium text-foreground">
            {{ appointment.student?.full_name || appointment.student?.email || 'Student' }}
            · {{ appointment.status }}
          </p>
          <p class="mt-1 text-muted-foreground">
            {{ formatRange(appointment.start_at, appointment.end_at, timezone) }}
          </p>
        </li>
      </ul>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          class="transition-smooth"
          :disabled="saving"
          @click="emit('update:open', false)"
        >
          Go back
        </Button>
        <Button type="button" class="transition-smooth" :disabled="saving" @click="emit('confirm')">
          {{ saving ? 'Saving…' : 'Add time off anyway' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
