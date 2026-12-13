import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Tables } from '@/types/database'
import { supabase } from '@/lib/supabase'

export type AvailabilityRule = Pick<
  Tables<'availability_rules'>,
  'id' | 'day_of_week' | 'start_time' | 'end_time' | 'is_active'
>

export type BusyRange = Pick<Tables<'appointments'>, 'start_at' | 'end_at'>

export interface AvailabilityRuleInput {
  day_of_week: number
  start_time: string
  end_time: string
  is_active?: boolean
}

export const useAvailabilityStore = defineStore('availability', () => {
  const rules = ref<AvailabilityRule[]>([])
  const rulesLoading = ref(false)
  const rulesError = ref<string | null>(null)
  const rulesLoaded = ref(false)
  const teacherTimezone = ref<string | null>(null)
  const teacherTimezoneLoading = ref(false)
  const teacherTimezoneError = ref<string | null>(null)
  let teacherTimezoneLoaded = false
  const busyLoading = ref(false)
  const busyError = ref<string | null>(null)
  let busyRequest = 0

  const saving = ref(false)

  async function fetchTeacherTimezone(force = false): Promise<boolean> {
    if (teacherTimezoneLoaded && !force) return true

    teacherTimezoneLoading.value = true
    teacherTimezoneError.value = null

    try {
      const { data, error: queryError } = await supabase.rpc('get_teacher_timezone')
      if (queryError) {
        teacherTimezoneError.value = queryError.message
        return false
      }

      if (!data) {
        teacherTimezoneError.value = 'The teacher timezone is not configured.'
        return false
      }

      teacherTimezone.value = data
      teacherTimezoneLoaded = true
      return true
    } catch (caughtError: unknown) {
      teacherTimezoneError.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to load the teacher timezone.'
      return false
    } finally {
      teacherTimezoneLoading.value = false
    }
  }

  async function fetchRules(force = false): Promise<boolean> {
    if (rulesLoaded.value && !force) return true

    rulesLoading.value = true
    rulesError.value = null

    try {
      const { data, error: queryError } = await supabase
        .from('availability_rules')
        .select('id, day_of_week, start_time, end_time, is_active')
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

  async function addRule(rule: AvailabilityRuleInput): Promise<boolean> {
    return saveRule(async () => {
      const { error: insertError } = await supabase.from('availability_rules').insert(rule)
      if (insertError) throw new Error(insertError.message)
      rulesLoaded.value = false
      return fetchRules(true)
    })
  }

  async function updateRule(
    ruleId: string,
    updates: Partial<AvailabilityRuleInput>,
  ): Promise<boolean> {
    return saveRule(async () => {
      const { error: updateError } = await supabase
        .from('availability_rules')
        .update(updates)
        .eq('id', ruleId)
      if (updateError) throw new Error(updateError.message)
      rulesLoaded.value = false
      return fetchRules(true)
    })
  }

  async function deleteRule(ruleId: string): Promise<boolean> {
    return saveRule(async () => {
      const { error: deleteError } = await supabase
        .from('availability_rules')
        .delete()
        .eq('id', ruleId)
      if (deleteError) throw new Error(deleteError.message)
      rulesLoaded.value = false
      return fetchRules(true)
    })
  }

  async function saveRule(operation: () => Promise<boolean>): Promise<boolean> {
    rulesError.value = null
    saving.value = true
    try {
      return await operation()
    } catch (caughtError: unknown) {
      rulesError.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to save availability.'
      return false
    } finally {
      saving.value = false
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
    teacherTimezone,
    teacherTimezoneLoading,
    teacherTimezoneError,
    saving,
    busyLoading,
    busyError,
    fetchRules,
    fetchTeacherTimezone,
    addRule,
    updateRule,
    deleteRule,
    fetchBusyRanges,
  }
})
