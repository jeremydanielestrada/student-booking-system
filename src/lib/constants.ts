export const BOOKING_DURATIONS_MINUTES = [25, 40] as const
export type BookingDurationMinutes = (typeof BOOKING_DURATIONS_MINUTES)[number]
export const MAX_BOOKING_DURATION_MINUTES = Math.max(...BOOKING_DURATIONS_MINUTES)
