import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Tables } from '@/types/database'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/lib/supabase'

type Profile = Tables<'profiles'>

export interface ProfileDetails {
  fullName: string
  timezone: string
}

export const useProfileStore = defineStore('profile', () => {
  const profile = ref<Profile | null>(null)
  const loading = ref(true)
  const saving = ref(false)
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

  async function updateMine(details: ProfileDetails): Promise<boolean> {
    error.value = null
    const userId = useAuthStore().session?.user.id
    if (!userId) {
      error.value = 'Sign in to update your profile.'
      return false
    }

    const fullName = details.fullName.trim()
    const timezone = details.timezone.trim()
    if (!fullName) {
      error.value = 'Enter your full name.'
      return false
    }

    try {
      new Intl.DateTimeFormat(undefined, { timeZone: timezone })
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof RangeError
          ? 'Enter a valid timezone, such as America/Los_Angeles.'
          : caughtError instanceof Error
            ? caughtError.message
            : 'Unable to validate the timezone.'
      return false
    }

    saving.value = true
    try {
      const { data, error: updateError } = await supabase
        .from('profiles')
        .update({ full_name: fullName, timezone })
        .eq('id', userId)
        .select('*')
        .single()

      if (updateError) {
        error.value = updateError.message
        return false
      }

      profile.value = data
      return true
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to update your profile.'
      return false
    } finally {
      saving.value = false
    }
  }

  function avatarPathFromUrl(avatarUrl: string, userId: string): string | null {
    try {
      const path = new URL(avatarUrl).pathname
      const prefix = '/storage/v1/object/public/avatars/'
      const prefixIndex = path.indexOf(prefix)
      if (prefixIndex === -1) return null

      const objectPath = decodeURIComponent(path.slice(prefixIndex + prefix.length))
      const pathSegments = objectPath.split('/')
      return pathSegments[0] === userId && !pathSegments.includes('..') ? objectPath : null
    } catch {
      return null
    }
  }

  async function replaceAvatar(file: File): Promise<boolean> {
    error.value = null
    const authStore = useAuthStore()
    const userId = authStore.session?.user.id
    if (!userId) {
      error.value = 'Sign in to update your profile picture.'
      return false
    }

    const extensions: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    }
    const extension = extensions[file.type]
    if (!extension || file.size === 0) {
      error.value = 'Choose a JPEG, PNG, or WebP image.'
      return false
    }
    if (file.size > 2 * 1024 * 1024) {
      error.value = 'The profile picture must be 2 MB or smaller.'
      return false
    }

    if (!profile.value) await fetchMine()
    if (!profile.value) {
      if (!error.value) error.value = 'Your profile could not be loaded.'
      return false
    }

    const previousAvatarUrl = profile.value.avatar_url
    const objectPath = `${userId}/${crypto.randomUUID()}.${extension}`
    saving.value = true

    try {
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(objectPath, file, {
          cacheControl: '3600',
          contentType: file.type,
          upsert: false,
        })

      if (uploadError) {
        error.value = uploadError.message
        return false
      }

      const avatarUrl = supabase.storage.from('avatars').getPublicUrl(objectPath).data.publicUrl
      const { data, error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', userId)
        .select('*')
        .single()

      if (updateError) {
        const { error: cleanupError } = await supabase.storage
          .from('avatars')
          .remove([objectPath])
        error.value = cleanupError
          ? `${updateError.message} The uploaded file could not be removed: ${cleanupError.message}`
          : updateError.message
        return false
      }

      profile.value = data
      const previousObjectPath = previousAvatarUrl
        ? avatarPathFromUrl(previousAvatarUrl, userId)
        : null
      if (previousObjectPath) {
        const { error: removeError } = await supabase.storage
          .from('avatars')
          .remove([previousObjectPath])
        if (removeError) {
          error.value = `Your picture was updated, but the previous file could not be deleted: ${removeError.message}`
        }
      }

      return true
    } catch (caughtError: unknown) {
      error.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to update your profile picture.'
      return false
    } finally {
      saving.value = false
    }
  }

  function clear(): void {
    profile.value = null
    loading.value = false
    saving.value = false
    error.value = null
  }

  function clearError(): void {
    error.value = null
  }

  return {
    profile,
    loading,
    saving,
    error,
    fetchMine,
    updateMine,
    replaceAvatar,
    clear,
    clearError,
  }
})
