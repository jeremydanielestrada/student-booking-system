import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Tables } from '@/types/database'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/lib/supabase'

export type Appointment = Pick<
  Tables<'appointments'>,
  'id' | 'start_at' | 'end_at' | 'status' | 'topic' | 'student_notes' | 'meeting_url'
>

export interface BookingDetails {
  startAt: string
  endAt: string
  topic: string
  notes: string
}

export type BookingResult = 'success' | 'conflict' | 'error'

export const useAppointmentStore = defineStore('appointments', () => {
  const appointments = ref<Appointment[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref<string | null>(null)

  const upcoming = computed(() =>
    appointments.value.filter((appointment) => Date.parse(appointment.start_at) >= Date.now()),
  )
  const past = computed(() =>
    appointments.value
      .filter((appointment) => Date.parse(appointment.start_at) < Date.now())
      .sort((a, b) => b.start_at.localeCompare(a.start_at)),
  )

  async function fetchMine(): Promise<void> {
    appointments.value = []
    error.value = null
    loading.value = true

    try {
      const userId = useAuthStore().session?.user.id
      if (!userId) {
        error.value = 'Sign in to load your appointments.'
        return
      }

      const { data, error: queryError } = await supabase
        .from('appointments')
        .select('id, start_at, end_at, status, topic, student_notes, meeting_url')
        .eq('student_id', userId)
        .order('start_at', { ascending: true })

      if (queryError) {
        error.value = queryError.message
        return
      }

      appointments.value = data
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to load your appointments.'
    } finally {
      loading.value = false
    }
  }

  async function book(details: BookingDetails): Promise<BookingResult> {
    error.value = null
    saving.value = true

    try {
      const userId = useAuthStore().session?.user.id
      if (!userId) {
        error.value = 'Sign in before booking a lesson.'
        return 'error'
      }

      const { data, error: insertError } = await supabase
        .from('appointments')
        .insert({
          student_id: userId,
          start_at: details.startAt,
          end_at: details.endAt,
          status: 'pending',
          topic: details.topic.trim() || null,
          student_notes: details.notes.trim() || null,
        })
        .select('id, start_at, end_at, status, topic, student_notes, meeting_url')
        .single()

      if (insertError) {
        if (insertError.code === '23P01') {
          error.value = 'That time was just booked. Please choose another available slot.'
          return 'conflict'
        }

        error.value = insertError.message
        return 'error'
      }

      appointments.value = [...appointments.value, data].sort((a, b) =>
        a.start_at.localeCompare(b.start_at),
      )
      return 'success'
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to book this lesson.'
      return 'error'
    } finally {
      saving.value = false
    }
  }

  async function cancel(appointmentId: string): Promise<boolean> {
    error.value = null
    saving.value = true

    try {
      const userId = useAuthStore().session?.user.id
      if (!userId) {
        error.value = 'Sign in before cancelling an appointment.'
        return false
      }

      const { data, error: updateError } = await supabase
        .from('appointments')
        .update({ status: 'cancelled' })
        .eq('id', appointmentId)
        .eq('student_id', userId)
        .in('status', ['pending', 'confirmed'])
        .select('id')
        .maybeSingle()

      if (updateError) {
        error.value = updateError.message
        return false
      }

      if (!data) {
        error.value = 'This appointment can no longer be cancelled. Refresh and try again.'
        return false
      }

      appointments.value = appointments.value.map((appointment) =>
        appointment.id === appointmentId
          ? { ...appointment, status: 'cancelled' }
          : appointment,
      )
      return true
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to cancel this appointment.'
      return false
    } finally {
      saving.value = false
    }
  }

  function clearError(): void {
    error.value = null
  }

  return { appointments, upcoming, past, loading, saving, error, fetchMine, book, cancel, clearError }
})
