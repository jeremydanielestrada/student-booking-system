<script setup lang="ts">
import { Card, CardContent } from '@/components/ui/card'
import AppointmentStatusBadge from '@/components/appointments/AppointmentStatusBadge.vue'
import type { StudentAppointment } from '@/stores/students'

defineProps<{
  appointments: StudentAppointment[]
  timezone: string
  error: string | null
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
  <section class="space-y-4" aria-labelledby="student-appointment-history-heading">
    <div>
      <h2 id="student-appointment-history-heading" class="text-xl font-semibold tracking-tight">
        Appointment history
      </h2>
      <p class="mt-1 text-sm text-muted-foreground">
        {{ appointments.length }} {{ appointments.length === 1 ? 'appointment' : 'appointments' }}
      </p>
    </div>

    <p v-if="error" role="alert" class="text-sm text-destructive">
      Appointment history could not be loaded: {{ error }}
    </p>
    <Card v-else-if="appointments.length === 0" class="border-border/70 bg-card">
      <CardContent class="py-8 text-center text-sm text-muted-foreground">
        This student has no appointments yet.
      </CardContent>
    </Card>
    <div v-else class="space-y-3">
      <Card
        v-for="appointment in appointments"
        :key="appointment.id"
        class="border-border/70 bg-card shadow-sm"
      >
        <CardContent class="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0">
            <p class="font-medium">{{ appointment.topic || 'Lesson' }}</p>
            <p class="mt-1 text-sm text-muted-foreground">
              {{ formatRange(appointment.start_at, appointment.end_at, timezone) }}
            </p>
            <p v-if="appointment.student_notes" class="mt-2 text-sm text-muted-foreground">
              Student notes: {{ appointment.student_notes }}
            </p>
          </div>
          <AppointmentStatusBadge :status="appointment.status" />
        </CardContent>
      </Card>
    </div>
  </section>
</template>
