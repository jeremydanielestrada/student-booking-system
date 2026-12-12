import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Tables } from '@/types/database'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/lib/supabase'

type UpcomingAppointment = Pick<
  Tables<'appointments'>,
  'id' | 'start_at' | 'end_at' | 'status' | 'topic' | 'meeting_url'
>

export const useAppointmentStore = defineStore('appointments', () => {
  const upcoming = ref<UpcomingAppointment[]>([])
  const loading = ref(true)
  const error = ref<string | null>(null)

  async function fetchUpcoming(): Promise<void> {
    upcoming.value = []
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
        .select('id, start_at, end_at, status, topic, meeting_url')
        .eq('student_id', userId)
        .gte('start_at', new Date().toISOString())
        .in('status', ['pending', 'confirmed'])
        .order('start_at', { ascending: true })

      if (queryError) {
        error.value = queryError.message
        return
      }

      upcoming.value = data
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to load your appointments.'
    } finally {
      loading.value = false
    }
  }

  return { upcoming, loading, error, fetchUpcoming }
})
