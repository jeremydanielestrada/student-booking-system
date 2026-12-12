import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AuthError, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

export type SignUpResult = 'signed-in' | 'confirmation-required' | 'error'

export const useAuthStore = defineStore('auth', () => {
  const session = ref<Session | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const initialized = ref(false)
  let initialization: Promise<void> | null = null

  function authErrorMessage(authError: AuthError): string {
    switch (authError.code) {
      case 'invalid_credentials':
        return 'The email or password is incorrect.'
      case 'user_already_exists':
        return 'An account with this email already exists.'
      case 'email_address_invalid':
      case 'invalid_email':
        return 'Enter a valid email address.'
      case 'weak_password':
        return 'Choose a stronger password and try again.'
      default:
        return authError.message
    }
  }

  async function loadProfile(): Promise<void> {
    try {
      const { useProfileStore } = await import('@/stores/profile')
      await useProfileStore().fetchMine()
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to load your profile.'
    }
  }

  async function clearProfile(): Promise<void> {
    try {
      const { useProfileStore } = await import('@/stores/profile')
      useProfileStore().clear()
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to clear the signed-out profile.'
    }
  }

  function initialize(): Promise<void> {
    if (initialized.value) return Promise.resolve()
    if (initialization) return initialization

    initialization = (async () => {
      error.value = null
      try {
        const { data, error: authError } = await supabase.auth.getSession()
        if (authError) {
          error.value = authErrorMessage(authError)
          return
        }

        session.value = data.session
        if (session.value) await loadProfile()
      } catch (caughtError: unknown) {
        error.value =
          caughtError instanceof Error ? caughtError.message : 'Unable to restore your session.'
      } finally {
        initialized.value = true
        initialization = null
      }
    })()

    return initialization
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
        error.value = authErrorMessage(authError)
        return false
      }

      if (!data.session) {
        error.value = 'Sign-in did not return an active session.'
        return false
      }

      session.value = data.session
      await loadProfile()
      return true
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to sign in right now.'
      return false
    } finally {
      loading.value = false
    }
  }

  async function signUp(
    fullName: string,
    email: string,
    password: string,
  ): Promise<SignUpResult> {
    loading.value = true
    error.value = null

    try {
      const normalizedName = fullName.trim()
      if (!normalizedName) {
        error.value = 'Enter your full name.'
        return 'error'
      }

      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: normalizedName } },
      })

      if (authError) {
        error.value = authErrorMessage(authError)
        return 'error'
      }

      session.value = data.session
      if (session.value) await loadProfile()
      return data.session ? 'signed-in' : 'confirmation-required'
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to create your account.'
      return 'error'
    } finally {
      loading.value = false
    }
  }

  async function signOut(): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      const { error: authError } = await supabase.auth.signOut()
      if (authError) {
        error.value = authErrorMessage(authError)
        return false
      }

      session.value = null
      await clearProfile()
      return true
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to sign out right now.'
      return false
    } finally {
      loading.value = false
    }
  }

  function clearError(): void {
    error.value = null
  }

  return { session, loading, error, initialize, signIn, signUp, signOut, clearError }
})
