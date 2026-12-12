import { computed, ref } from 'vue'
import { parseDateTime, today } from '@internationalized/date'
import type { DateValue } from 'reka-ui'
import { BOOKING_SLOT_DURATION_MINUTES } from '@/lib/constants'
import { useAvailabilityStore } from '@/stores/availability'
import { useProfileStore } from '@/stores/profile'

export interface BookingSlot {
  startAt: string
  endAt: string
  label: string
}

export function useBookingSlots() {
  const availabilityStore = useAvailabilityStore()
  const profileStore = useProfileStore()
  const selectedDate = ref<DateValue>()
  const slots = ref<BookingSlot[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const timeZone = computed(
    () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
  )
  const minimumDate = computed(() => today(timeZone.value))
  let requestSequence = 0

  async function initialize(): Promise<void> {
    error.value = null
    loading.value = true

    try {
      if (!profileStore.profile) await profileStore.fetchMine()
      if (profileStore.error) {
        error.value = profileStore.error
        return
      }

      if (!(await availabilityStore.fetchRules())) {
        error.value = availabilityStore.rulesError
        return
      }

      selectedDate.value = today(timeZone.value)
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to prepare the booking page.'
      return
    } finally {
      loading.value = false
    }

    await refreshSlots()
  }

  async function selectDate(date: DateValue | undefined): Promise<void> {
    if (!date) return

    selectedDate.value = date
    await refreshSlots()
  }

  async function refreshSlots(): Promise<void> {
    const date = selectedDate.value
    if (!date) return

    const requestId = ++requestSequence
    const dateString = date.toString()
    const nextDateString = date.add({ days: 1 }).toString()
    const timezone = timeZone.value
    const rangeStart = parseDateTime(`${dateString}T00:00:00`).toDate(timezone)
    const rangeEnd = parseDateTime(`${nextDateString}T00:00:00`).toDate(timezone)

    slots.value = []
    error.value = null
    loading.value = true

    try {
      const busyRanges = await availabilityStore.fetchBusyRanges(
        rangeStart.toISOString(),
        rangeEnd.toISOString(),
      )

      if (requestId !== requestSequence) return
      if (!busyRanges) {
        error.value = availabilityStore.busyError
        return
      }

      const weekday = new Date(`${dateString}T00:00:00.000Z`).getUTCDay()
      const matchingRules = availabilityStore.rules.filter(
        (rule) => rule.day_of_week === weekday,
      )
      const duration = BOOKING_SLOT_DURATION_MINUTES * 60_000
      const now = Date.now()
      const formatter = new Intl.DateTimeFormat(undefined, {
        timeStyle: 'short',
        timeZone: timezone,
      })
      const availableSlots: BookingSlot[] = []

      for (const rule of matchingRules) {
        const ruleStart = parseDateTime(`${dateString}T${rule.start_time}`).toDate(timezone)
        const ruleEnd = parseDateTime(`${dateString}T${rule.end_time}`).toDate(timezone)
        const ruleStartTime = ruleStart.getTime()
        const ruleEndTime = ruleEnd.getTime()

        if (ruleEndTime <= ruleStartTime) continue

        for (
          let startTime = ruleStartTime;
          startTime + duration <= ruleEndTime;
          startTime += duration
        ) {
          const endTime = startTime + duration
          if (startTime <= now) continue

          const overlapsBusyRange = busyRanges.some(
            (busyRange) =>
              startTime < new Date(busyRange.end_at).getTime() &&
              endTime > new Date(busyRange.start_at).getTime(),
          )
          if (overlapsBusyRange) continue

          const start = new Date(startTime)
          const end = new Date(endTime)
          availableSlots.push({
            startAt: start.toISOString(),
            endAt: end.toISOString(),
            label: `${formatter.format(start)} – ${formatter.format(end)}`,
          })
        }
      }

      slots.value = availableSlots.sort((a, b) => a.startAt.localeCompare(b.startAt))
    } catch (caughtError: unknown) {
      if (requestId === requestSequence) {
        error.value =
          caughtError instanceof Error ? caughtError.message : 'Unable to calculate available times.'
      }
    } finally {
      if (requestId === requestSequence) {
        loading.value = false
      }
    }
  }

  return {
    selectedDate,
    minimumDate,
    timeZone,
    slots,
    loading,
    error,
    initialize,
    selectDate,
    refreshSlots,
  }
}
