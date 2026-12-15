<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { DateValue } from 'reka-ui'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import AvailableTimeSlots from '@/components/booking/AvailableTimeSlots.vue'
import BookingCalendar from '@/components/booking/BookingCalendar.vue'
import BookingConfirmationDialog from '@/components/booking/BookingConfirmationDialog.vue'
import ClassDurationSelector from '@/components/booking/ClassDurationSelector.vue'
import { useBookingSlots, type BookingSlot } from '@/composables/useBookingSlots'
import { useAppointmentStore, type BookingDetails } from '@/stores/appointments'

const appointmentStore = useAppointmentStore()
const router = useRouter()
const {
  selectedDate,
  visibleMonth,
  durationMinutes,
  minimumDate,
  timeZone,
  timeOffError,
  slots,
  loading,
  error,
  initialize,
  selectDate,
  setVisibleMonth,
  setDurationMinutes,
  refreshSlots,
  getTimeOffReasons,
  getAvailableSlotCount,
} = useBookingSlots()

const selectedSlot = ref<BookingSlot | null>(null)
const dialogOpen = ref(false)
const bookingFeedback = ref<string | null>(null)

const selectedDateLabel = computed(() => {
  if (!selectedDate.value) return 'Choose a date'

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'full',
    timeZone: timeZone.value,
  }).format(selectedDate.value.toDate(timeZone.value))
})

function chooseSlot(slot: BookingSlot): void {
  appointmentStore.clearError()
  bookingFeedback.value = null
  selectedSlot.value = slot
  dialogOpen.value = true
}

function setDialogOpen(open: boolean): void {
  dialogOpen.value = open
  if (!open) selectedSlot.value = null
}

async function changeDate(date: DateValue | undefined): Promise<void> {
  bookingFeedback.value = null
  appointmentStore.clearError()
  await selectDate(date)
}

async function changeVisibleMonth(month: DateValue): Promise<void> {
  await setVisibleMonth(month)
}

async function confirmBooking(details: Pick<BookingDetails, 'topic' | 'notes'>): Promise<void> {
  if (!selectedSlot.value) return

  bookingFeedback.value = null
  const result = await appointmentStore.book({
    startAt: selectedSlot.value.startAt,
    endAt: selectedSlot.value.endAt,
    ...details,
  })

  if (result === 'conflict') {
    bookingFeedback.value = appointmentStore.error
    toast.error(appointmentStore.error || 'That time was just booked. Please choose another slot.')
    setDialogOpen(false)
    await refreshSlots()
    return
  }

  if (result === 'error') {
    toast.error(appointmentStore.error || 'Unable to book this lesson.')
    return
  }

  setDialogOpen(false)
  await router.replace({ name: 'appointments' })
}

onMounted(() => {
  void initializeBookingPage()
})

async function initializeBookingPage(): Promise<void> {
  await initialize()
  if (error.value) toast.error(error.value)
}
</script>

<template>
  <div class="space-y-8">
    <header>
      <p class="text-sm font-medium text-primary">Schedule a lesson</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight">Book an appointment</h1>
      <p class="mt-3 max-w-2xl leading-6 text-muted-foreground">
        Choose a date and an available time. Times are shown in {{ timeZone }}.
      </p>
    </header>

    <p v-if="bookingFeedback" role="alert" class="text-sm text-destructive">
      {{ bookingFeedback }}
    </p>
    <p v-if="error" role="alert" class="text-sm text-destructive">{{ error }}</p>

    <ClassDurationSelector
      :model-value="durationMinutes"
      @update:model-value="setDurationMinutes"
    />

    <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
      <BookingCalendar
        :date="selectedDate"
        :placeholder="visibleMonth"
        :minimum-date="minimumDate"
        :disabled="loading"
        :time-off-error="timeOffError"
        :get-time-off-reasons="getTimeOffReasons"
        :get-available-slot-count="getAvailableSlotCount"
        @update:date="changeDate"
        @update:placeholder="changeVisibleMonth"
      />
      <AvailableTimeSlots
        :slots="slots"
        :selected-date-label="selectedDateLabel"
        :loading="loading"
        :error="error"
        :duration-minutes="durationMinutes"
        @select="chooseSlot"
      />
    </div>

    <BookingConfirmationDialog
      :open="dialogOpen"
      :selected-slot="selectedSlot"
      :selected-date-label="selectedDateLabel"
      :saving="appointmentStore.saving"
      :error="appointmentStore.error"
      @update:open="setDialogOpen"
      @confirm="confirmBooking"
    />
  </div>
</template>
