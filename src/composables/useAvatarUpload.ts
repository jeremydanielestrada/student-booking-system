import { onScopeDispose, ref } from 'vue'
import { useProfileStore } from '@/stores/profile'

const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024

export function useAvatarUpload() {
  const profileStore = useProfileStore()
  const selectedFile = ref<File | null>(null)
  const previewUrl = ref<string | null>(null)
  const validationError = ref<string | null>(null)

  function clearPreview(): void {
    if (!previewUrl.value) return
    URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = null
  }

  function chooseFile(file: File | null): void {
    clearPreview()
    selectedFile.value = null
    validationError.value = null
    profileStore.clearError()

    if (!file) return
    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      validationError.value = 'Choose a JPEG, PNG, or WebP image.'
      return
    }
    if (file.size === 0) {
      validationError.value = 'The selected image is empty.'
      return
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      validationError.value = 'The profile picture must be 2 MB or smaller.'
      return
    }

    selectedFile.value = file
    previewUrl.value = URL.createObjectURL(file)
  }

  async function uploadSelected(): Promise<boolean> {
    validationError.value = null
    if (!selectedFile.value) {
      validationError.value = 'Choose a profile picture first.'
      return false
    }

    const uploaded = await profileStore.replaceAvatar(selectedFile.value)
    if (uploaded) {
      selectedFile.value = null
      clearPreview()
    }
    return uploaded
  }

  onScopeDispose(clearPreview)

  return { selectedFile, previewUrl, validationError, chooseFile, uploadSelected }
}
