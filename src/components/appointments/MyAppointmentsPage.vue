<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import AppointmentList from '@/components/appointments/AppointmentList.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAppointmentStore } from '@/stores/appointments'
import { useProfileStore } from '@/stores/profile'

const appointmentStore = useAppointmentStore()
const profileStore = useProfileStore()
const cancellingId = ref<string | null>(null)
const deletingId = ref<string | null>(null)
const appointmentPendingDeletionId = ref<string | null>(null)
const historyTab = ref<'cancelled' | 'past'>('cancelled')
const isTeacher = computed(() => profileStore.profile?.role === 'teacher')
const timezone = computed(
  () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
)
const upcomingAppointments = computed(() => {
  if (!isTeacher.value) return appointmentStore.upcoming

  const now = Date.now()
  return appointmentStore.allAppointments.filter(
    (appointment) =>
      appointment.status !== 'cancelled' &&
      Date.parse(appointment.start_at) >= now &&
      (appointment.status === 'pending' || appointment.status === 'confirmed'),
  )
})
const pastAppointments = computed(() => {
  if (!isTeacher.value) return appointmentStore.past

  return appointmentStore.allAppointments
    .filter(
      (appointment) =>
        appointment.status !== 'cancelled' &&
        (appointment.status === 'completed' || Date.parse(appointment.start_at) < Date.now()),
    )
    .sort((a, b) => b.start_at.localeCompare(a.start_at))
})
const cancelledAppointments = computed(() => {
  const appointments = isTeacher.value
    ? appointmentStore.allAppointments
    : appointmentStore.appointments

  return appointments
    .filter((appointment) => appointment.status === 'cancelled')
    .sort((a, b) => b.start_at.localeCompare(a.start_at))
})
const pendingDeletion = computed(() => {
  const appointments = isTeacher.value
    ? appointmentStore.allAppointments
    : appointmentStore.appointments
  return appointments.find((appointment) => appointment.id === appointmentPendingDeletionId.value)
})
const historyAppointments = computed(() =>
  historyTab.value === 'cancelled' ? cancelledAppointments.value : pastAppointments.value,
)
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

function requestDelete(appointmentId: string): void {
  appointmentStore.clearError()
  appointmentPendingDeletionId.value = appointmentId
}

function closeDeleteDialog(open: boolean): void {
  if (!open && !deletingId.value) {
    appointmentPendingDeletionId.value = null
    appointmentStore.clearError()
  }
}

async function deleteHistoryAppointment(): Promise<void> {
  const appointmentId = appointmentPendingDeletionId.value
  if (!appointmentId) return

  deletingId.value = appointmentId
  if (await appointmentStore.deleteAppointment(appointmentId)) {
    appointmentPendingDeletionId.value = null
    toast.success('Appointment deleted.')
  } else {
    toast.error(appointmentStore.error || 'Unable to delete this appointment.')
  }
  deletingId.value = null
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

    <div class="flex flex-wrap gap-2" role="group" aria-label="Appointment history view">
      <Button
        type="button"
        :variant="historyTab === 'cancelled' ? 'default' : 'outline'"
        :aria-pressed="historyTab === 'cancelled'"
        class="transition-smooth"
        @click="historyTab = 'cancelled'"
      >
        Cancelled
      </Button>
      <Button
        type="button"
        :variant="historyTab === 'past' ? 'default' : 'outline'"
        :aria-pressed="historyTab === 'past'"
        class="transition-smooth"
        @click="historyTab = 'past'"
      >
        Past
      </Button>
    </div>

    <AppointmentList
      :title="historyTab === 'cancelled' ? 'Cancelled' : 'Past'"
      :description="
        historyTab === 'cancelled'
          ? isTeacher
            ? 'Appointments that were cancelled.'
            : 'Appointments that you or your teacher cancelled.'
          : isTeacher
            ? 'Previous lessons with students.'
            : 'Your completed and previous appointments.'
      "
      :appointments="historyAppointments"
      :timezone="timezone"
      :loading="appointmentsLoading"
      :error="appointmentStore.error"
      :empty-message="
        historyTab === 'cancelled' ? 'No cancelled appointments.' : 'No past appointments yet.'
      "
      :show-calendar-icon="false"
      :allow-cancellation="false"
      :allow-deletion="isTeacher"
      :saving="appointmentStore.saving"
      :cancelling-id="cancellingId"
      :deleting-id="deletingId"
      :show-student-name="isTeacher"
      @delete="requestDelete"
    />

    <Dialog :open="appointmentPendingDeletionId !== null" @update:open="closeDeleteDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete appointment?</DialogTitle>
          <DialogDescription>
            This permanently deletes the {{ pendingDeletion?.status }} appointment “{{
              pendingDeletion?.topic || 'Lesson'
            }}” from your history. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <p v-if="appointmentStore.error" role="alert" class="text-sm text-destructive">
          {{ appointmentStore.error }}
        </p>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            class="transition-smooth"
            :disabled="deletingId !== null"
            @click="closeDeleteDialog(false)"
          >
            Keep appointment
          </Button>
          <Button
            type="button"
            variant="destructive"
            class="transition-smooth"
            :disabled="deletingId !== null"
            @click="deleteHistoryAppointment"
          >
            {{ deletingId ? 'Deleting…' : 'Delete appointment' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
