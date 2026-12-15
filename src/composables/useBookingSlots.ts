import { computed, ref } from 'vue'
import { parseDate, parseDateTime, today } from '@internationalized/date'
import type { DateValue } from 'reka-ui'
import {
  BOOKING_DURATIONS_MINUTES,
  MAX_BOOKING_DURATION_MINUTES,
  type BookingDurationMinutes,
} from '@/lib/constants'
import { useAvailabilityStore, type BusyRange } from '@/stores/availability'
import { useProfileStore } from '@/stores/profile'
import { useTimeOffStore } from '@/stores/timeOff'

export interface BookingSlot {
  startAt: string
  endAt: string
  label: string
}

export function useBookingSlots() {
  const availabilityStore = useAvailabilityStore()
  const profileStore = useProfileStore()
  const timeOffStore = useTimeOffStore()
  const selectedDate = ref<DateValue>()
  const visibleMonth = ref<DateValue>()
  const durationMinutes = ref<BookingDurationMinutes>(BOOKING_DURATIONS_MINUTES[0])
  const slots = ref<BookingSlot[]>([])
  const availableSlotCountsByDate = ref<Record<string, number>>({})
  const loading = ref(false)
  const error = ref<string | null>(null)
  const timeOffError = computed(() => timeOffStore.error)
  const timeZone = computed(
    () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
  )
  const timeOffReasonsByDate = computed(() => {
    const reasonsByDate = new Map<string, string[]>()

    for (const entry of timeOffStore.entries) {
      const startTime = Date.parse(entry.start_at)
      const endTime = Date.parse(entry.end_at)
      if (!Number.isFinite(startTime) || !Number.isFinite(endTime) || endTime <= startTime) continue

      const firstDate = dateInTimezone(new Date(startTime), timeZone.value)
      const lastDate = dateInTimezone(new Date(endTime - 1), timeZone.value)
      const reason = entry.reason?.trim() || 'Unavailable'

      for (
        let date = firstDate;
        date <= lastDate;
        date = parseDate(date).add({ days: 1 }).toString()
      ) {
        const reasons = reasonsByDate.get(date) ?? []
        if (!reasons.includes(reason)) reasons.push(reason)
        reasonsByDate.set(date, reasons)
      }
    }

    return reasonsByDate
  })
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

      const [rulesLoaded, timezoneLoaded] = await Promise.all([
        availabilityStore.fetchRules(),
        availabilityStore.fetchTeacherTimezone(),
        timeOffStore.fetchAll(),
      ])
      if (!rulesLoaded) {
        error.value = availabilityStore.rulesError
        return
      }
      if (!timezoneLoaded) {
        error.value = availabilityStore.teacherTimezoneError
        return
      }

      selectedDate.value = today(timeZone.value)
      visibleMonth.value = selectedDate.value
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
    const selectedMonth = date.set({ day: 1 })
    if (!visibleMonth.value || !isSameMonth(visibleMonth.value, selectedMonth)) {
      visibleMonth.value = selectedMonth
    }
    await refreshSlots()
  }

  async function setVisibleMonth(month: DateValue): Promise<void> {
    if (visibleMonth.value && isSameMonth(visibleMonth.value, month)) return

    visibleMonth.value = month
    await refreshSlots()
  }

  async function setDurationMinutes(duration: BookingDurationMinutes): Promise<void> {
    if (durationMinutes.value === duration) return

    durationMinutes.value = duration
    await refreshSlots()
  }

  function getTimeOffReasons(date: DateValue): string[] {
    return timeOffReasonsByDate.value.get(date.toString()) ?? []
  }

  function getAvailableSlotCount(date: DateValue): number {
    return availableSlotCountsByDate.value[date.toString()] ?? 0
  }

  async function refreshSlots(): Promise<void> {
    const requestId = ++requestSequence
    const month = visibleMonth.value || selectedDate.value
    if (!month) return

    const timezone = timeZone.value
    const teacherTimezone = availabilityStore.teacherTimezone
    const duration = durationMinutes.value
    const monthStart = month.set({ day: 1 })
    const firstDate = monthStart.add({ days: -7 })
    const endDate = monthStart.add({ months: 1 }).add({ days: 7 })
    const rangeStart = parseDateTime(`${firstDate.toString()}T00:00:00`).toDate(timezone)
    const rangeEnd = parseDateTime(`${endDate.toString()}T00:00:00`).toDate(timezone)
    const busyRangeEnd = new Date(rangeEnd.getTime() + MAX_BOOKING_DURATION_MINUTES * 60_000)
    const selectedDateStart = selectedDate.value
      ? parseDateTime(`${selectedDate.value.toString()}T00:00:00`).toDate(timezone)
      : null
    const selectedDateIsInRange =
      selectedDateStart !== null && selectedDateStart >= rangeStart && selectedDateStart < rangeEnd

    if (selectedDateIsInRange) slots.value = []
    availableSlotCountsByDate.value = {}
    error.value = null
    loading.value = true

    try {
      if (!teacherTimezone) {
        throw new Error(
          availabilityStore.teacherTimezoneError || 'The teacher timezone is unavailable.',
        )
      }

      const busyRanges = await availabilityStore.fetchBusyRanges(
        rangeStart.toISOString(),
        busyRangeEnd.toISOString(),
      )

      if (requestId !== requestSequence) return
      if (!busyRanges) {
        error.value = availabilityStore.busyError
        return
      }

      const availableSlots = buildAvailableSlots(
        rangeStart,
        rangeEnd,
        busyRanges,
        timezone,
        teacherTimezone,
        duration,
      )
      const slotCounts: Record<string, number> = {}
      for (const slot of availableSlots) {
        const date = dateInTimezone(new Date(slot.startAt), timezone)
        slotCounts[date] = (slotCounts[date] ?? 0) + 1
      }

      availableSlotCountsByDate.value = slotCounts
      const selectedDateString = selectedDate.value?.toString()
      if (selectedDateIsInRange) {
        slots.value = selectedDateString
          ? availableSlots.filter(
              (slot) => dateInTimezone(new Date(slot.startAt), timezone) === selectedDateString,
            )
          : []
      }
    } catch (caughtError: unknown) {
      if (requestId === requestSequence) {
        error.value =
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to calculate available times.'
      }
    } finally {
      if (requestId === requestSequence) {
        loading.value = false
      }
    }
  }

  function buildAvailableSlots(
    rangeStart: Date,
    rangeEnd: Date,
    busyRanges: BusyRange[],
    timezone: string,
    teacherTimezone: string,
    durationMinutes: BookingDurationMinutes,
  ): BookingSlot[] {
    const duration = durationMinutes * 60_000
    const now = Date.now()
    const formatter = new Intl.DateTimeFormat(undefined, {
      timeStyle: 'short',
      timeZone: timezone,
    })
    const availableSlots: BookingSlot[] = []
    const firstTeacherDate = dateInTimezone(rangeStart, teacherTimezone)
    const lastTeacherDate = dateInTimezone(new Date(rangeEnd.getTime() - 1), teacherTimezone)

    for (
      let teacherDate = firstTeacherDate;
      teacherDate <= lastTeacherDate;
      teacherDate = parseDate(teacherDate).add({ days: 1 }).toString()
    ) {
      const weekday = new Date(`${teacherDate}T00:00:00.000Z`).getUTCDay()
      const matchingRules = availabilityStore.rules.filter(
        (rule) => rule.is_active && rule.day_of_week === weekday,
      )

      for (const rule of matchingRules) {
        const ruleStart = parseDateTime(`${teacherDate}T${rule.start_time}`).toDate(teacherTimezone)
        const ruleEnd = parseDateTime(`${teacherDate}T${rule.end_time}`).toDate(teacherTimezone)
        const ruleStartTime = ruleStart.getTime()
        const ruleEndTime = ruleEnd.getTime()

        if (ruleEndTime <= ruleStartTime) continue

        for (
          let startTime = ruleStartTime;
          startTime + duration <= ruleEndTime;
          startTime += duration
        ) {
          const endTime = startTime + duration
          if (
            startTime <= now ||
            startTime < rangeStart.getTime() ||
            startTime >= rangeEnd.getTime()
          ) {
            continue
          }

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
    }

    return availableSlots.sort((a, b) => a.startAt.localeCompare(b.startAt))
  }

  function isSameMonth(first: DateValue, second: DateValue): boolean {
    return first.year === second.year && first.month === second.month
  }

  function dateInTimezone(value: Date, timezone: string): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(value)
    const part = (type: 'year' | 'month' | 'day') => parts.find((item) => item.type === type)?.value

    return `${part('year')}-${part('month')}-${part('day')}`
  }

  return {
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
  }
}
