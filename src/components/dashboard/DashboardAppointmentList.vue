<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { toast } from 'vue-sonner'
import { CalendarDays, Clock3 } from '@lucide/vue'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import AppointmentStatusBadge from '@/components/appointments/AppointmentStatusBadge.vue'
import { useAppointmentStore } from '@/stores/appointments'
import { useProfileStore } from '@/stores/profile'

const appointmentStore = useAppointmentStore()
const profileStore = useProfileStore()
const timezone = computed(
  () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
)

function formatAppointmentRange(startAt: string, endAt: string): string {
  const formatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone.value,
  })

  return `${formatter.format(new Date(startAt))} – ${formatter.format(new Date(endAt))}`
}

onMounted(() => {
  void loadAppointments()
})

async function loadAppointments(): Promise<void> {
  await appointmentStore.fetchMine()
  if (appointmentStore.error) toast.error(appointmentStore.error)
}
</script>

<template>
  <section id="appointments" aria-labelledby="appointments-title" class="scroll-mt-24">
    <div class="mb-4">
      <h2 id="appointments-title" class="text-xl font-semibold tracking-tight">My appointments</h2>
      <p class="mt-1 text-sm text-muted-foreground">
        Your future lessons and their current status.
      </p>
    </div>
    <Card class="border-border/70 bg-card shadow-sm">
      <CardContent class="px-6 py-5">
        <div
          v-if="appointmentStore.loading"
          role="status"
          aria-label="Loading your appointments"
          class="space-y-3 py-5"
        >
          <Skeleton class="h-5 w-2/3" />
          <Skeleton class="h-4 w-1/2" />
          <Skeleton class="h-4 w-1/3" />
        </div>
        <p v-else-if="appointmentStore.error" role="alert" class="py-5 text-sm text-destructive">
          {{ appointmentStore.error }}
        </p>
        <div
          v-else-if="appointmentStore.upcoming.length === 0"
          class="flex flex-col items-center py-5 text-center"
        >
          <CalendarDays class="size-8 text-muted-foreground" aria-hidden="true" />
          <p class="mt-4 font-medium text-foreground">No upcoming appointments</p>
          <p class="mt-1 max-w-md text-sm leading-6 text-muted-foreground">
            When you book a lesson, it will appear here.
          </p>
        </div>
        <ul v-else class="divide-y divide-border">
          <li
            v-for="appointment in appointmentStore.upcoming"
            :key="appointment.id"
            class="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="min-w-0">
              <p class="font-medium text-foreground">{{ appointment.topic || 'Lesson' }}</p>
              <p class="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                <Clock3 class="size-4 shrink-0" aria-hidden="true" />
                {{ formatAppointmentRange(appointment.start_at, appointment.end_at) }}
              </p>
            </div>
            <AppointmentStatusBadge :status="appointment.status" />
          </li>
        </ul>
      </CardContent>
    </Card>
  </section>
</template>
