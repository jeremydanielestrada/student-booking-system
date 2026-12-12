<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import AuthForm from '@/components/auth/AuthForm.vue'
import type { AuthCredentials } from '@/components/auth/AuthForm.vue'
import AuthLayout from '@/components/auth/AuthLayout.vue'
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
    successMessage.value = 'Check your email for a confirmation link to finish creating your account.'
  }
}
</script>

<template>
  <AuthLayout
    eyebrow="Start learning"
    title="Create your student account"
    description="Sign up to manage your profile and book lessons with your teacher."
  >
    <AuthForm
      mode="signup"
      :loading="authStore.loading"
      :error-message="authStore.error"
      :success-message="successMessage"
      @submit="signUp"
      @clear-error="authStore.clearError"
    />

    <template #footer>
      Already have an account?
      <RouterLink
        to="/login"
        class="font-medium text-foreground underline-offset-4 transition-smooth hover:underline"
      >
        Sign in
      </RouterLink>
    </template>
  </AuthLayout>
</template>
