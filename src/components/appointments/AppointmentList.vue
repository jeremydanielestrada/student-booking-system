<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CalendarDays } from '@lucide/vue'
import AppointmentStatusBadge from '@/components/appointments/AppointmentStatusBadge.vue'
import type { Appointment } from '@/stores/appointments'

const PAGE_SIZE = 10
const props = defineProps<{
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
const currentPage = ref(1)
const pageCount = computed(() => Math.max(1, Math.ceil(props.appointments.length / PAGE_SIZE)))
const paginatedAppointments = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return props.appointments.slice(start, start + PAGE_SIZE)
})
const firstVisibleAppointment = computed(() =>
  props.appointments.length === 0 ? 0 : (currentPage.value - 1) * PAGE_SIZE + 1,
)
const lastVisibleAppointment = computed(() =>
  Math.min(currentPage.value * PAGE_SIZE, props.appointments.length),
)

watch(
  () => props.appointments,
  () => {
    currentPage.value = 1
  },
)

watch(pageCount, (count) => {
  if (currentPage.value > count) currentPage.value = count
})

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

    <div v-if="loading" role="status" aria-label="Loading appointments" class="space-y-2">
      <Skeleton class="h-10 w-full" />
      <Skeleton class="h-12 w-full" />
      <Skeleton class="h-12 w-full" />
    </div>
    <p v-else-if="error" class="text-sm text-muted-foreground">
      {{ title }} appointments are unavailable.
    </p>
    <div
      v-else-if="appointments.length === 0"
      class="rounded-lg border border-border bg-card px-6 py-8 text-center"
    >
      <div class="flex flex-col items-center">
        <CalendarDays
          v-if="showCalendarIcon"
          class="size-8 text-muted-foreground"
          aria-hidden="true"
        />
        <p class="mt-4 text-sm text-muted-foreground">
          {{ emptyMessage }}
        </p>
      </div>
    </div>
    <div v-else class="overflow-x-auto rounded-lg border border-border bg-card">
      <table class="w-full min-w-[48rem] text-left text-sm">
        <caption class="sr-only">
          {{
            title
          }}
          appointments
        </caption>
        <thead
          class="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground"
        >
          <tr>
            <th v-if="showStudentName" scope="col" class="px-4 py-3 font-medium">Student</th>
            <th scope="col" class="px-4 py-3 font-medium">Lesson</th>
            <th scope="col" class="px-4 py-3 font-medium">Date and time</th>
            <th scope="col" class="px-4 py-3 font-medium">Status</th>
            <th
              v-if="allowCancellation || allowDeletion"
              scope="col"
              class="px-4 py-3 text-right font-medium"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border">
          <tr
            v-for="appointment in paginatedAppointments"
            :key="appointment.id"
            class="transition-smooth hover:bg-accent/50"
          >
            <td v-if="showStudentName" class="px-4 py-3 text-muted-foreground">
              {{ appointment.student?.full_name || appointment.student?.email || 'Student' }}
            </td>
            <th scope="row" class="px-4 py-3 font-medium text-foreground">
              {{ appointment.topic || 'Lesson' }}
            </th>
            <td class="px-4 py-3 text-muted-foreground">
              {{ formatTimeRange(appointment.start_at, appointment.end_at, timezone) }}
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-3">
                <AppointmentStatusBadge :status="appointment.status" />
                <a
                  v-if="appointment.status === 'confirmed' && appointment.meeting_url"
                  :href="appointment.meeting_url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="rounded-sm font-medium text-foreground underline-offset-4 transition-smooth hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Join meeting
                </a>
              </div>
            </td>
            <td v-if="allowCancellation || allowDeletion" class="px-4 py-3 text-right">
              <Button
                v-if="
                  allowCancellation &&
                  (appointment.status === 'pending' || appointment.status === 'confirmed')
                "
                type="button"
                variant="outline"
                size="sm"
                class="transition-smooth"
                :disabled="saving || cancellingId === appointment.id"
                @click="emit('cancel', appointment.id)"
              >
                {{ cancellingId === appointment.id ? 'Cancelling…' : 'Cancel' }}
              </Button>
              <Button
                v-if="
                  allowDeletion &&
                  (appointment.status === 'cancelled' || appointment.status === 'completed')
                "
                type="button"
                variant="destructive"
                size="sm"
                class="transition-smooth"
                :disabled="saving || deletingId === appointment.id"
                @click="emit('delete', appointment.id)"
              >
                {{ deletingId === appointment.id ? 'Deleting…' : 'Delete' }}
              </Button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div
      v-if="!loading && !error && appointments.length > 0"
      class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <p class="text-sm text-muted-foreground">
        Showing {{ firstVisibleAppointment }}–{{ lastVisibleAppointment }} of
        {{ appointments.length }} appointments
      </p>
      <div class="flex items-center justify-between gap-3 sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          class="transition-smooth"
          :disabled="currentPage === 1"
          @click="currentPage -= 1"
        >
          Previous
        </Button>
        <span class="text-sm text-muted-foreground" aria-live="polite">
          Page {{ currentPage }} of {{ pageCount }}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          class="transition-smooth"
          :disabled="currentPage === pageCount"
          @click="currentPage += 1"
        >
          Next
        </Button>
      </div>
    </div>
  </section>
</template>
