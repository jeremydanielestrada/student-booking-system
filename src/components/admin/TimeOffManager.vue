<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { parseDateTime } from '@internationalized/date'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import TimeOffConflictDialog from '@/components/admin/TimeOffConflictDialog.vue'
import TimeOffForm from '@/components/admin/TimeOffForm.vue'
import TimeOffRangeList from '@/components/admin/TimeOffRangeList.vue'
import { useAppointmentStore, type TeacherAppointment } from '@/stores/appointments'
import { useProfileStore } from '@/stores/profile'
import { useTimeOffStore, type TimeOffInput } from '@/stores/timeOff'

const profileStore = useProfileStore()
const timeOffStore = useTimeOffStore()
const appointmentStore = useAppointmentStore()
const resetSignal = ref(0)
const ready = ref(false)
const timeOffLoadFailed = ref(false)
const appointmentCheckError = ref<string | null>(null)
const conflictDialogOpen = ref(false)
const conflicts = ref<TeacherAppointment[]>([])
const pendingTimeOff = ref<TimeOffInput | null>(null)
const timezone = computed(
  () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
)

onMounted(() => {
  void initialize()
})

async function initialize(): Promise<void> {
  if (!profileStore.profile) await profileStore.fetchMine()
  if (!profileStore.profile) {
    timeOffStore.error = profileStore.error || 'Unable to load the teacher timezone.'
    timeOffLoadFailed.value = true
    toast.error(timeOffStore.error)
    return
  }

  const [timeOffLoaded, appointmentsLoaded] = await Promise.all([
    timeOffStore.fetchAll(),
    appointmentStore.fetchAll(),
  ])
  timeOffLoadFailed.value = !timeOffLoaded
  if (!timeOffLoaded) toast.error(timeOffStore.error || 'Unable to load blocked times.')
  if (!appointmentsLoaded) {
    appointmentCheckError.value =
      appointmentStore.error || 'Existing appointments could not be checked for conflicts.'
  }
  ready.value = true
}

async function addRange(range: {
  startLocal: string
  endLocal: string
  reason: string
}): Promise<void> {
  timeOffStore.error = null
  try {
    const appointmentsLoaded = await appointmentStore.fetchAll()
    if (!appointmentsLoaded) {
      appointmentCheckError.value =
        appointmentStore.error || 'Existing appointments could not be checked for conflicts.'
      timeOffStore.error =
        'Time off was not added because appointment conflicts could not be checked.'
      toast.error(timeOffStore.error)
      return
    }
    appointmentCheckError.value = null

    const startAt = parseDateTime(range.startLocal).toDate(timezone.value)
    const endAt = parseDateTime(range.endLocal).toDate(timezone.value)
    if (endAt <= startAt) {
      timeOffStore.error = 'The end date and time must be later than the start.'
      return
    }

    const input: TimeOffInput = {
      start_at: startAt.toISOString(),
      end_at: endAt.toISOString(),
      reason: range.reason.trim() || null,
    }

    const startTime = startAt.getTime()
    const endTime = endAt.getTime()
    const conflictingAppointments = appointmentStore.allAppointments.filter((appointment) => {
      if (appointment.status !== 'pending' && appointment.status !== 'confirmed') return false
      if (Date.parse(appointment.end_at) <= Date.now()) return false
      return (
        startTime < Date.parse(appointment.end_at) && endTime > Date.parse(appointment.start_at)
      )
    })

    if (conflictingAppointments.length) {
      pendingTimeOff.value = input
      conflicts.value = conflictingAppointments
      conflictDialogOpen.value = true
      return
    }

    await saveTimeOff(input)
  } catch (caughtError: unknown) {
    timeOffStore.error =
      caughtError instanceof Error ? caughtError.message : 'Enter a valid date and time range.'
  }
}

async function saveTimeOff(input: TimeOffInput): Promise<void> {
  const added = await timeOffStore.add(input)
  if (!added) {
    toast.error(timeOffStore.error || 'Unable to add this blocked range.')
    return
  }

  resetSignal.value += 1
  conflictDialogOpen.value = false
  pendingTimeOff.value = null
  conflicts.value = []
  toast.success('Time off added.')
}

async function removeTimeOff(entryId: string): Promise<void> {
  if (await timeOffStore.remove(entryId)) {
    toast.success('Time off removed.')
  } else {
    toast.error(timeOffStore.error || 'Unable to remove this blocked range.')
  }
}

async function confirmTimeOff(): Promise<void> {
  if (!pendingTimeOff.value) return
  await saveTimeOff(pendingTimeOff.value)
}

function closeConflictDialog(open: boolean): void {
  conflictDialogOpen.value = open
  if (open) return
  pendingTimeOff.value = null
  conflicts.value = []
}
</script>

<template>
  <div class="space-y-6">
    <header>
      <p class="text-sm font-medium text-primary">Teacher administration</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight">Time off</h1>
      <p class="mt-3 leading-6 text-muted-foreground">
        Block dates and times when lessons cannot be booked. Your timezone is {{ timezone }}.
      </p>
    </header>

    <p v-if="timeOffStore.error" role="alert" class="text-sm text-destructive">
      {{ timeOffStore.error }}
    </p>
    <p v-if="profileStore.loading" role="status" class="text-sm text-muted-foreground">
      Loading teacher profile…
    </p>
    <p v-if="appointmentCheckError" role="alert" class="text-sm text-destructive">
      {{ appointmentCheckError }} Time off will not cancel existing appointments.
    </p>
    <Button
      v-if="timeOffLoadFailed"
      type="button"
      variant="outline"
      class="transition-smooth"
      :disabled="timeOffStore.loading"
      @click="initialize"
    >
      Retry loading blocked times
    </Button>

    <TimeOffForm
      :saving="timeOffStore.saving"
      :reset-signal="resetSignal"
      :timezone="timezone"
      :disabled="!ready"
      @submit="addRange"
    />
    <TimeOffRangeList
      :entries="timeOffStore.entries"
      :timezone="timezone"
      :saving="timeOffStore.saving"
      :loading="timeOffStore.loading"
      :load-failed="timeOffLoadFailed"
      @remove="removeTimeOff"
    />
    <TimeOffConflictDialog
      :open="conflictDialogOpen"
      :conflicts="conflicts"
      :timezone="timezone"
      :saving="timeOffStore.saving"
      @update:open="closeConflictDialog"
      @confirm="confirmTimeOff"
    />
  </div>
</template>
