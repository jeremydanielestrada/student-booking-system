<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import AuthForm from '@/components/auth/AuthForm.vue'
import type { AuthCredentials } from '@/components/auth/AuthForm.vue'
import AuthLayout from '@/components/auth/AuthLayout.vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

async function signIn(credentials: AuthCredentials): Promise<void> {
  if (await authStore.signIn(credentials.email, credentials.password)) {
    await router.replace({ name: 'dashboard' })
  }
}
</script>

<template>
  <AuthLayout
    eyebrow="Welcome back"
    title="Pick up where you left off"
    description="Sign in to manage your student profile and upcoming lessons."
  >
    <AuthForm
      mode="login"
      :loading="authStore.loading"
      :error-message="authStore.error"
      @submit="signIn"
      @clear-error="authStore.clearError"
    />

    <template #footer>
      New to Student Booking?
      <RouterLink
        to="/signup"
        class="font-medium text-foreground underline-offset-4 transition-smooth hover:underline"
      >
        Create an account
      </RouterLink>
    </template>
  </AuthLayout>
</template>
