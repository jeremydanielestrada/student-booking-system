<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import AuthForm from '@/components/auth/AuthForm.vue'
import type { AuthCredentials } from '@/components/auth/AuthForm.vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const successMessage = ref<string | null>(null)

async function signUp(credentials: AuthCredentials): Promise<void> {
  successMessage.value = null
  const result = await authStore.signUp(
    credentials.fullName ?? '',
    credentials.email,
    credentials.password,
  )

  if (result === 'signed-in') {
    await router.replace({ name: 'dashboard' })
  } else if (result === 'confirmation-required') {
    successMessage.value =
      'Check your email for a confirmation link to finish creating your account.'
    toast.success(successMessage.value)
  } else {
    toast.error(authStore.error || 'Unable to create your account.')
  }
}
</script>

<template>
  <AuthForm
    mode="signup"
    :loading="authStore.loading"
    :error-message="authStore.error"
    :success-message="successMessage"
    @submit="signUp"
    @clear-error="authStore.clearError"
  />
</template>
