import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

export type SignUpResult = 'signed-in' | 'confirmation-required' | 'error'

export const useAuthStore = defineStore('auth', () => {
  const session = ref<Session | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function initialize(): Promise<void> {
    try {
      const { data, error: authError } = await supabase.auth.getSession()
      if (authError) {
        error.value = authError.message
        return
      }

      session.value = data.session
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to restore your session.'
    }
  }

  async function signIn(email: string, password: string): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) {
        error.value = authError.message
        return false
      }

      session.value = data.session
      return true
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to sign in right now.'
      return false
    } finally {
      loading.value = false
    }
  }

  async function signUp(email: string, password: string): Promise<SignUpResult> {
    loading.value = true
    error.value = null

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
      })

      if (authError) {
        error.value = authError.message
        return 'error'
      }

      session.value = data.session
      return data.session ? 'signed-in' : 'confirmation-required'
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to create your account.'
      return 'error'
    } finally {
      loading.value = false
    }
  }

  return { session, loading, error, initialize, signIn, signUp }
})
