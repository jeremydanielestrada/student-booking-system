<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import AppointmentList from '@/components/appointments/AppointmentList.vue'
import { useAppointmentStore } from '@/stores/appointments'
import { useProfileStore } from '@/stores/profile'

const appointmentStore = useAppointmentStore()
const profileStore = useProfileStore()
const cancellingId = ref<string | null>(null)
const isTeacher = computed(() => profileStore.profile?.role === 'teacher')
const timezone = computed(
  () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
)
const upcomingAppointments = computed(() => {
  if (!isTeacher.value) return appointmentStore.upcoming

  const now = Date.now()
  return appointmentStore.allAppointments.filter(
    (appointment) =>
      Date.parse(appointment.start_at) >= now &&
      (appointment.status === 'pending' || appointment.status === 'confirmed'),
  )
})
const pastAppointments = computed(() => {
  if (!isTeacher.value) return appointmentStore.past

  return appointmentStore.allAppointments
    .filter(
      (appointment) =>
        appointment.status === 'completed' || Date.parse(appointment.start_at) < Date.now(),
    )
    .sort((a, b) => b.start_at.localeCompare(a.start_at))
})
const appointmentsLoading = computed(() =>
  isTeacher.value ? appointmentStore.allLoading : appointmentStore.loading,
)

async function loadAppointments(): Promise<void> {
  if (!profileStore.profile) await profileStore.fetchMine()
  if (isTeacher.value) {
    if (!(await appointmentStore.fetchAll())) {
      toast.error(appointmentStore.error || 'Unable to load appointments.')
    }
    return
  }
  await appointmentStore.fetchMine()
  if (appointmentStore.error) toast.error(appointmentStore.error)
}

async function cancelAppointment(appointmentId: string): Promise<void> {
  cancellingId.value = appointmentId
  try {
    if (await appointmentStore.cancel(appointmentId)) {
      toast.success('Appointment cancelled.')
    } else {
      toast.error(appointmentStore.error || 'Unable to cancel this appointment.')
    }
  } finally {
    cancellingId.value = null
  }
}

onMounted(() => {
  void loadAppointments()
})
</script>

<template>
  <div class="space-y-8">
    <header>
      <p class="text-sm font-medium text-primary">Your schedule</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight">
        {{ isTeacher ? 'Student appointments' : 'My appointments' }}
      </h1>
      <p class="mt-3 leading-6 text-muted-foreground">
        {{
          isTeacher
            ? 'Review upcoming and past appointments booked with you.'
            : 'Review your upcoming and past lessons.'
        }}
        Times are shown in {{ timezone }}.
      </p>
    </header>

    <p v-if="appointmentStore.error" role="alert" class="text-sm text-destructive">
      {{ appointmentStore.error }}
    </p>

    <AppointmentList
      :title="isTeacher ? 'Upcoming student appointments' : 'Upcoming'"
      :description="
        isTeacher
          ? 'Future lessons students have booked with you.'
          : 'Your future appointments and their status.'
      "
      :appointments="upcomingAppointments"
      :timezone="timezone"
      :loading="appointmentsLoading"
      :error="appointmentStore.error"
      :empty-message="
        isTeacher
          ? 'No students have booked an upcoming lesson with you.'
          : 'No upcoming appointments. Book a lesson to see it listed here.'
      "
      :show-calendar-icon="true"
      :allow-cancellation="!isTeacher"
      :saving="appointmentStore.saving"
      :cancelling-id="cancellingId"
      :show-student-name="isTeacher"
      @cancel="cancelAppointment"
    />

    <AppointmentList
      title="Past"
      :description="
        isTeacher ? 'Previous lessons with students.' : 'Your completed and previous appointments.'
      "
      :appointments="pastAppointments"
      :timezone="timezone"
      :loading="appointmentsLoading"
      :error="appointmentStore.error"
      empty-message="No past appointments yet."
      :show-calendar-icon="false"
      :allow-cancellation="false"
      :saving="appointmentStore.saving"
      :cancelling-id="cancellingId"
      :show-student-name="isTeacher"
    />
  </div>
</template>
