<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import TeacherAppointmentCard from '@/components/admin/TeacherAppointmentCard.vue'
import { useAppointmentStore, type TeacherAppointmentUpdate } from '@/stores/appointments'
import { useProfileStore } from '@/stores/profile'
import type { Enums } from '@/types/database'

type StatusFilter = Enums<'appointment_status'> | 'all'

const appointmentStore = useAppointmentStore()
const profileStore = useProfileStore()
const statusFilter = ref<StatusFilter>('all')
const fromDate = ref('')
const toDate = ref('')
const appointmentPendingDeletionId = ref<string | null>(null)
const deletingId = ref<string | null>(null)
const timezone = computed(
  () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
)

function dateInTimezone(value: string): string {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: timezone.value,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(value))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? ''

  return `${part('year')}-${part('month')}-${part('day')}`
}

const filteredAppointments = computed(() =>
  appointmentStore.allAppointments.filter((appointment) => {
    if (statusFilter.value !== 'all' && appointment.status !== statusFilter.value) return false
    const appointmentDate = dateInTimezone(appointment.start_at)
    if (fromDate.value && appointmentDate < fromDate.value) return false
    if (toDate.value && appointmentDate > toDate.value) return false
    return true
  }),
)
const pendingDeletion = computed(() =>
  appointmentStore.allAppointments.find(
    (appointment) => appointment.id === appointmentPendingDeletionId.value,
  ),
)

onMounted(() => {
  if (!profileStore.profile) void profileStore.fetchMine()
  void appointmentStore.fetchAll()
})

async function updateAppointment(
  appointmentId: string,
  updates: TeacherAppointmentUpdate,
): Promise<void> {
  if (await appointmentStore.updateForTeacher(appointmentId, updates)) {
    toast.success(updates.status ? `Appointment ${updates.status}.` : 'Appointment details saved.')
  } else {
    toast.error(appointmentStore.error || 'Unable to update this appointment.')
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

async function deleteCancelledAppointment(): Promise<void> {
  const appointmentId = appointmentPendingDeletionId.value
  if (!appointmentId) return

  deletingId.value = appointmentId
  if (await appointmentStore.deleteCancelled(appointmentId)) {
    appointmentPendingDeletionId.value = null
    toast.success('Cancelled appointment deleted.')
  } else {
    toast.error(appointmentStore.error || 'Unable to delete this cancelled appointment.')
  }
  deletingId.value = null
}

async function refresh(): Promise<void> {
  await appointmentStore.fetchAll()
}
</script>

<template>
  <div class="space-y-6">
    <header>
      <p class="text-sm font-medium text-primary">Teacher administration</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight">Appointments</h1>
      <p class="mt-3 leading-6 text-muted-foreground">
        Review student bookings and manage each appointment.
      </p>
    </header>

    <div class="grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-3">
      <div class="space-y-2">
        <Label for="appointment-status-filter">Status</Label>
        <NativeSelect id="appointment-status-filter" v-model="statusFilter">
          <NativeSelectOption value="all">All statuses</NativeSelectOption>
          <NativeSelectOption value="pending">Pending</NativeSelectOption>
          <NativeSelectOption value="confirmed">Confirmed</NativeSelectOption>
          <NativeSelectOption value="cancelled">Cancelled</NativeSelectOption>
          <NativeSelectOption value="completed">Completed</NativeSelectOption>
        </NativeSelect>
      </div>
      <div class="space-y-2">
        <Label for="appointment-from-date">From date ({{ timezone }})</Label>
        <Input id="appointment-from-date" v-model="fromDate" type="date" />
      </div>
      <div class="space-y-2">
        <Label for="appointment-to-date">To date ({{ timezone }})</Label>
        <Input id="appointment-to-date" v-model="toDate" type="date" />
      </div>
    </div>

    <p v-if="appointmentStore.error" role="alert" class="text-sm text-destructive">
      {{ appointmentStore.error }}
    </p>
    <div
      v-if="appointmentStore.allLoading"
      role="status"
      aria-label="Loading appointments"
      class="space-y-4"
    >
      <Skeleton class="h-64 w-full" />
      <Skeleton class="h-64 w-full" />
    </div>
    <div v-else-if="filteredAppointments.length" class="space-y-4">
      <TeacherAppointmentCard
        v-for="appointment in filteredAppointments"
        :key="appointment.id"
        :appointment="appointment"
        :timezone="timezone"
        :saving="appointmentStore.saving"
        @update="updateAppointment(appointment.id, $event)"
        @delete="requestDelete"
      />
    </div>
    <div
      v-else-if="!appointmentStore.error"
      class="rounded-lg border border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground"
    >
      No appointments match these filters.
    </div>
    <Button
      v-if="appointmentStore.error"
      type="button"
      variant="outline"
      class="transition-smooth"
      :disabled="appointmentStore.allLoading"
      @click="refresh"
    >
      Retry
    </Button>

    <Dialog
      :open="appointmentPendingDeletionId !== null"
      @update:open="closeDeleteDialog"
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete cancelled appointment?</DialogTitle>
          <DialogDescription>
            This permanently removes
            {{ pendingDeletion?.topic || 'this lesson' }} from appointment management. This
            action cannot be undone.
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
            @click="deleteCancelledAppointment"
          >
            {{ deletingId ? 'Deleting…' : 'Delete appointment' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
