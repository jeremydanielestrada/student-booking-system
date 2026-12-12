<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { DateValue } from 'reka-ui'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Textarea } from '@/components/ui/textarea'
import { BOOKING_SLOT_DURATION_MINUTES } from '@/lib/constants'
import { useAppointmentStore } from '@/stores/appointments'
import { useBookingSlots, type BookingSlot } from '@/composables/useBookingSlots'
import { useRouter } from 'vue-router'

const appointmentStore = useAppointmentStore()
const router = useRouter()
const {
  selectedDate,
  minimumDate,
  timeZone,
  slots,
  loading,
  error,
  initialize,
  selectDate,
  refreshSlots,
} = useBookingSlots()

const selectedSlot = ref<BookingSlot | null>(null)
const dialogOpen = ref(false)
const topic = ref('')
const notes = ref('')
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
  topic.value = ''
  notes.value = ''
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

async function confirmBooking(): Promise<void> {
  if (!selectedSlot.value) return

  bookingFeedback.value = null
  const result = await appointmentStore.book({
    startAt: selectedSlot.value.startAt,
    endAt: selectedSlot.value.endAt,
    topic: topic.value,
    notes: notes.value,
  })

  if (result === 'conflict') {
    bookingFeedback.value = appointmentStore.error
    dialogOpen.value = false
    selectedSlot.value = null
    await refreshSlots()
    return
  }

  if (result === 'error') return

  dialogOpen.value = false
  selectedSlot.value = null
  await router.replace({ name: 'appointments' })
}

onMounted(() => {
  void initialize()
})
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

    <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
      <Card class="border-border/70 bg-card shadow-sm">
        <CardHeader>
          <CardTitle>Choose a date</CardTitle>
          <CardDescription>Select a day to see available lesson times.</CardDescription>
        </CardHeader>
        <CardContent class="flex justify-center">
          <Calendar
            :model-value="selectedDate"
            :min-value="minimumDate"
            :disabled="loading"
            layout="month-and-year"
            @update:model-value="changeDate"
          />
        </CardContent>
      </Card>

      <Card class="border-border/70 bg-card shadow-sm">
        <CardHeader>
          <CardTitle>Available times</CardTitle>
          <CardDescription>{{ selectedDateLabel }}</CardDescription>
        </CardHeader>
        <CardContent>
          <p v-if="loading" role="status" class="py-4 text-sm text-muted-foreground">
            Checking availability…
          </p>
          <p v-else-if="error" class="py-4 text-sm text-muted-foreground">
            Available times could not be loaded.
          </p>
          <div
            v-else-if="slots.length === 0"
            class="py-4 text-sm leading-6 text-muted-foreground"
          >
            No available times on this date. Try another day.
          </div>
          <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
            <Button
              v-for="slot in slots"
              :key="slot.startAt"
              type="button"
              variant="outline"
              class="transition-smooth"
              @click="chooseSlot(slot)"
            >
              {{ slot.label }}
            </Button>
          </div>
          <p class="mt-4 text-xs text-muted-foreground">
            Each lesson is {{ BOOKING_SLOT_DURATION_MINUTES }} minutes.
          </p>
        </CardContent>
      </Card>
    </div>

    <Dialog :open="dialogOpen" @update:open="setDialogOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm your lesson</DialogTitle>
          <DialogDescription>
            {{ selectedSlot?.label }} · {{ selectedDateLabel }}
          </DialogDescription>
        </DialogHeader>

        <form class="space-y-4" @submit.prevent="confirmBooking">
          <div class="space-y-2">
            <Label for="booking-topic">Topic <span class="text-muted-foreground">(optional)</span></Label>
            <Input
              id="booking-topic"
              v-model="topic"
              autocomplete="off"
              placeholder="What would you like to study?"
              :disabled="appointmentStore.saving"
            />
          </div>

          <div class="space-y-2">
            <Label for="booking-notes">Notes <span class="text-muted-foreground">(optional)</span></Label>
            <Textarea
              id="booking-notes"
              v-model="notes"
              placeholder="Share anything the teacher should know."
              :disabled="appointmentStore.saving"
            />
          </div>

          <p v-if="appointmentStore.error" role="alert" class="text-sm text-destructive">
            {{ appointmentStore.error }}
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              class="transition-smooth"
              :disabled="appointmentStore.saving"
              @click="setDialogOpen(false)"
            >
              Back
            </Button>
            <Button
              type="submit"
              class="transition-smooth"
              :disabled="appointmentStore.saving || !selectedSlot"
            >
              {{ appointmentStore.saving ? 'Booking…' : 'Confirm booking' }}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>
