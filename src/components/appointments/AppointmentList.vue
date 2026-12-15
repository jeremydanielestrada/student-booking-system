<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { CalendarDays, Clock3 } from '@lucide/vue'
import AppointmentStatusBadge from '@/components/appointments/AppointmentStatusBadge.vue'
import type { Appointment } from '@/stores/appointments'

defineProps<{
  title: string
  description: string
  appointments: Appointment[]
  timezone: string
  loading: boolean
  error: string | null
  emptyMessage: string
  showCalendarIcon: boolean
  allowCancellation: boolean
  allowDeletion?: boolean
  saving: boolean
  cancellingId: string | null
  deletingId?: string | null
  showStudentName?: boolean
}>()

const emit = defineEmits<{
  cancel: [appointmentId: string]
  delete: [appointmentId: string]
}>()

function formatTimeRange(startAt: string, endAt: string, timezone: string): string {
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
  <section :aria-label="title" class="space-y-4">
    <div>
      <h2 class="text-xl font-semibold tracking-tight">{{ title }}</h2>
      <p class="mt-1 text-sm text-muted-foreground">{{ description }}</p>
    </div>

    <div v-if="loading" role="status" aria-label="Loading appointments" class="space-y-3">
      <Skeleton class="h-24 w-full" />
      <Skeleton class="h-24 w-full" />
    </div>
    <p v-else-if="error" class="text-sm text-muted-foreground">
      {{ title }} appointments are unavailable.
    </p>
    <Card v-else-if="appointments.length === 0" class="border-border/70 bg-card">
      <CardContent class="flex flex-col items-center py-8 text-center">
        <CalendarDays
          v-if="showCalendarIcon"
          class="size-8 text-muted-foreground"
          aria-hidden="true"
        />
        <p class="mt-4 text-sm text-muted-foreground">
          {{ emptyMessage }}
        </p>
      </CardContent>
    </Card>
    <div v-else class="space-y-3">
      <Card
        v-for="appointment in appointments"
        :key="appointment.id"
        class="border-border/70 bg-card shadow-sm"
      >
        <CardContent
          class="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div class="min-w-0">
            <p v-if="showStudentName" class="text-lg text-muted-foreground">
              {{ appointment.student?.full_name || appointment.student?.email || 'Student' }}
            </p>
            <p class="font-medium text-foreground">{{ appointment.topic || 'Lesson' }}</p>
            <p class="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Clock3 class="size-4 shrink-0" aria-hidden="true" />
              {{ formatTimeRange(appointment.start_at, appointment.end_at, timezone) }}
            </p>
          </div>
          <div class="flex shrink-0 items-center gap-3">
            <AppointmentStatusBadge :status="appointment.status" />
            <a
              v-if="appointment.status === 'confirmed' && appointment.meeting_url"
              :href="appointment.meeting_url"
              target="_blank"
              rel="noopener noreferrer"
              class="rounded-sm text-sm font-medium text-foreground underline-offset-4 transition-smooth hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Join meeting
            </a>
            <Button
              v-if="
                allowCancellation &&
                (appointment.status === 'pending' || appointment.status === 'confirmed')
              "
              type="button"
              variant="outline"
              class="transition-smooth"
              :disabled="saving || cancellingId === appointment.id"
              @click="emit('cancel', appointment.id)"
            >
              {{ cancellingId === appointment.id ? 'Cancelling…' : 'Cancel' }}
            </Button>
            <Button
              v-if="allowDeletion && appointment.status === 'cancelled'"
              type="button"
              variant="destructive"
              class="transition-smooth"
              :disabled="saving || deletingId === appointment.id"
              @click="emit('delete', appointment.id)"
            >
              {{ deletingId === appointment.id ? 'Deleting…' : 'Delete' }}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  </section>
</template>
