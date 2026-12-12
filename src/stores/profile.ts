import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Tables } from '@/types/database'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/lib/supabase'

type Profile = Tables<'profiles'>

export const useProfileStore = defineStore('profile', () => {
  const profile = ref<Profile | null>(null)
  const loading = ref(true)
  const error = ref<string | null>(null)

  async function fetchMine(): Promise<void> {
    profile.value = null
    error.value = null
    loading.value = true

    try {
      const userId = useAuthStore().session?.user.id
      if (!userId) {
        error.value = 'Sign in to load your profile.'
        return
      }

      const { data, error: queryError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (queryError) {
        error.value = queryError.message
        return
      }

      profile.value = data
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to load your profile.'
    } finally {
      loading.value = false
    }
  }

  return { profile, loading, error, fetchMine }
})
