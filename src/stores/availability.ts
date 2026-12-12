import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Tables } from '@/types/database'
import { supabase } from '@/lib/supabase'

export type AvailabilityRule = Pick<
  Tables<'availability_rules'>,
  'day_of_week' | 'start_time' | 'end_time'
>

export type BusyRange = Pick<Tables<'appointments'>, 'start_at' | 'end_at'>

export const useAvailabilityStore = defineStore('availability', () => {
  const rules = ref<AvailabilityRule[]>([])
  const rulesLoading = ref(false)
  const rulesError = ref<string | null>(null)
  const rulesLoaded = ref(false)
  const busyLoading = ref(false)
  const busyError = ref<string | null>(null)
  let busyRequest = 0

  async function fetchRules(): Promise<boolean> {
    if (rulesLoaded.value) return true

    rulesLoading.value = true
    rulesError.value = null

    try {
      const { data, error: queryError } = await supabase
        .from('availability_rules')
        .select('day_of_week, start_time, end_time')
        .eq('is_active', true)
        .order('day_of_week')
        .order('start_time')

      if (queryError) {
        rulesError.value = queryError.message
        return false
      }

      rules.value = data
      rulesLoaded.value = true
      return true
    } catch (caughtError: unknown) {
      rulesError.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to load availability.'
      return false
    } finally {
      rulesLoading.value = false
    }
  }

  async function fetchBusyRanges(
    rangeStart: string,
    rangeEnd: string,
  ): Promise<BusyRange[] | null> {
    const requestId = ++busyRequest
    busyLoading.value = true
    busyError.value = null

    try {
      const { data, error: queryError } = await supabase.rpc('get_busy_slots', {
        range_start: rangeStart,
        range_end: rangeEnd,
      })

      if (queryError) {
        busyError.value = queryError.message
        return null
      }

      return data
    } catch (caughtError: unknown) {
      busyError.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to check busy times.'
      return null
    } finally {
      if (requestId === busyRequest) {
        busyLoading.value = false
      }
    }
  }

  return {
    rules,
    rulesLoading,
    rulesError,
    busyLoading,
    busyError,
    fetchRules,
    fetchBusyRanges,
  }
})
