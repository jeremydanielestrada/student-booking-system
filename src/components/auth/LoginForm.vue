<script setup lang="ts">
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import AuthForm from '@/components/auth/AuthForm.vue'
import type { AuthCredentials } from '@/components/auth/AuthForm.vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

async function signIn(credentials: AuthCredentials): Promise<void> {
  if (await authStore.signIn(credentials.email, credentials.password)) {
    await router.replace({ name: 'dashboard' })
    return
  }

  toast.error(authStore.error || 'Unable to sign in.')
}
</script>

<template>
  <AuthForm
    mode="login"
    :loading="authStore.loading"
    :error-message="authStore.error"
    @submit="signIn"
    @clear-error="authStore.clearError"
  />
</template>
