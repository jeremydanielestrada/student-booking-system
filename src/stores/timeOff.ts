import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Tables } from '@/types/database'
import { supabase } from '@/lib/supabase'

export type TimeOff = Tables<'time_off'>

export interface TimeOffInput {
  start_at: string
  end_at: string
  reason: string | null
}

export const useTimeOffStore = defineStore('time-off', () => {
  const entries = ref<TimeOff[]>([])
  const loading = ref(false)
  const saving = ref(false)
  const error = ref<string | null>(null)

  async function fetchAll(): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      const { data, error: queryError } = await supabase
        .from('time_off')
        .select('*')
        .order('start_at', { ascending: true })

      if (queryError) {
        error.value = queryError.message
        return false
      }

      entries.value = data
      return true
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to load blocked times.'
      return false
    } finally {
      loading.value = false
    }
  }

  async function add(input: TimeOffInput): Promise<boolean> {
    error.value = null
    saving.value = true

    try {
      const { error: insertError } = await supabase.from('time_off').insert(input)
      if (insertError) {
        error.value = insertError.message
        return false
      }

      return await fetchAll()
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to block this date range.'
      return false
    } finally {
      saving.value = false
    }
  }

  async function remove(entryId: string): Promise<boolean> {
    error.value = null
    saving.value = true

    try {
      const { error: deleteError } = await supabase.from('time_off').delete().eq('id', entryId)
      if (deleteError) {
        error.value = deleteError.message
        return false
      }

      entries.value = entries.value.filter((entry) => entry.id !== entryId)
      return true
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to remove the blocked range.'
      return false
    } finally {
      saving.value = false
    }
  }

  return { entries, loading, saving, error, fetchAll, add, remove }
})
