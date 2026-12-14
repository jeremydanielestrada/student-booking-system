<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SignupForm from '@/components/auth/SignupForm.vue'
import AuthLayout from '@/components/auth/AuthLayout.vue'
</script>

<template>
  <AuthLayout
    eyebrow="Start learning"
    title="Create your student account"
    description="Sign up to manage your profile and book lessons with your teacher."
  >
    <SignupForm />

    <template #footer>
      Already have an account?
      <RouterLink
        to="/login"
        class="rounded-sm font-medium text-foreground underline-offset-4 transition-smooth hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Sign in
      </RouterLink>
    </template>
  </AuthLayout>
</template>
