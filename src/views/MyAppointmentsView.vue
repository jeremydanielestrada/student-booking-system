<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { CalendarDays, Clock3 } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import type { BadgeVariants } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAppointmentStore } from '@/stores/appointments'
import { useProfileStore } from '@/stores/profile'
import type { Enums } from '@/types/database'

const appointmentStore = useAppointmentStore()
const profileStore = useProfileStore()
const cancellingId = ref<string | null>(null)
const timezone = computed(
  () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
)

function formatTimeRange(startAt: string, endAt: string): string {
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone.value,
  })
  const endTimeFormatter = new Intl.DateTimeFormat(undefined, {
    timeStyle: 'short',
    timeZone: timezone.value,
  })

  return `${dateFormatter.format(new Date(startAt))} – ${endTimeFormatter.format(new Date(endAt))}`
}

function badgeVariant(status: Enums<'appointment_status'>): BadgeVariants['variant'] {
  switch (status) {
    case 'confirmed':
      return 'default'
    case 'cancelled':
      return 'destructive'
    case 'completed':
      return 'secondary'
    case 'pending':
      return 'outline'
  }
}

function statusLabel(status: Enums<'appointment_status'>): string {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

async function cancelAppointment(appointmentId: string): Promise<void> {
  cancellingId.value = appointmentId
  await appointmentStore.cancel(appointmentId)
  cancellingId.value = null
}

onMounted(() => {
  if (!profileStore.profile) void profileStore.fetchMine()
  void appointmentStore.fetchMine()
})
</script>

<template>
  <div class="space-y-8">
    <header>
      <p class="text-sm font-medium text-primary">Your schedule</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight">My appointments</h1>
      <p class="mt-3 leading-6 text-muted-foreground">
        Review your upcoming and past lessons. Times are shown in {{ timezone }}.
      </p>
    </header>

    <p v-if="appointmentStore.error" role="alert" class="text-sm text-destructive">
      {{ appointmentStore.error }}
    </p>

    <section aria-labelledby="upcoming-title" class="space-y-4">
      <div>
        <h2 id="upcoming-title" class="text-xl font-semibold tracking-tight">Upcoming</h2>
        <p class="mt-1 text-sm text-muted-foreground">Your future appointments and their status.</p>
      </div>

      <p v-if="appointmentStore.loading" role="status" class="text-sm text-muted-foreground">
        Loading your appointments…
      </p>
      <p v-else-if="appointmentStore.error" class="text-sm text-muted-foreground">
        Upcoming appointments are unavailable.
      </p>
      <Card v-else-if="appointmentStore.upcoming.length === 0" class="border-border/70 bg-card">
        <CardContent class="flex flex-col items-center py-10 text-center">
          <CalendarDays class="size-8 text-muted-foreground" aria-hidden="true" />
          <p class="mt-4 font-medium text-foreground">No upcoming appointments</p>
          <p class="mt-1 text-sm text-muted-foreground">
            Book a lesson to see it listed here.
          </p>
        </CardContent>
      </Card>
      <div v-else class="space-y-3">
        <Card
          v-for="appointment in appointmentStore.upcoming"
          :key="appointment.id"
          class="border-border/70 bg-card shadow-sm"
        >
          <CardContent class="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div class="min-w-0">
              <p class="font-medium text-foreground">{{ appointment.topic || 'Lesson' }}</p>
              <p class="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Clock3 class="size-4 shrink-0" aria-hidden="true" />
                {{ formatTimeRange(appointment.start_at, appointment.end_at) }}
              </p>
            </div>
            <div class="flex shrink-0 items-center gap-3">
              <Badge :variant="badgeVariant(appointment.status)">
                {{ statusLabel(appointment.status) }}
              </Badge>
              <Button
                v-if="appointment.status === 'pending' || appointment.status === 'confirmed'"
                type="button"
                variant="outline"
                class="transition-smooth"
                :disabled="
                  appointmentStore.loading ||
                  appointmentStore.saving ||
                  cancellingId === appointment.id
                "
                @click="cancelAppointment(appointment.id)"
              >
                {{ cancellingId === appointment.id ? 'Cancelling…' : 'Cancel' }}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>

    <section aria-labelledby="past-title" class="space-y-4">
      <div>
        <h2 id="past-title" class="text-xl font-semibold tracking-tight">Past</h2>
        <p class="mt-1 text-sm text-muted-foreground">Your completed and previous appointments.</p>
      </div>

      <p v-if="appointmentStore.loading" role="status" class="text-sm text-muted-foreground">
        Loading your appointment history…
      </p>
      <p v-else-if="appointmentStore.error" class="text-sm text-muted-foreground">
        Appointment history is unavailable.
      </p>
      <Card v-else-if="appointmentStore.past.length === 0" class="border-border/70 bg-card">
        <CardContent class="py-8 text-center text-sm text-muted-foreground">
          No past appointments yet.
        </CardContent>
      </Card>
      <div v-else class="space-y-3">
        <Card
          v-for="appointment in appointmentStore.past"
          :key="appointment.id"
          class="border-border/70 bg-card shadow-sm"
        >
          <CardContent class="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div class="min-w-0">
              <p class="font-medium text-foreground">{{ appointment.topic || 'Lesson' }}</p>
              <p class="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Clock3 class="size-4 shrink-0" aria-hidden="true" />
                {{ formatTimeRange(appointment.start_at, appointment.end_at) }}
              </p>
            </div>
            <Badge :variant="badgeVariant(appointment.status)">
              {{ statusLabel(appointment.status) }}
            </Badge>
          </CardContent>
        </Card>
      </div>
    </section>
  </div>
</template>
