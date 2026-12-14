<script setup lang="ts">
import { RouterLink } from 'vue-router'
import LoginForm from '@/components/auth/LoginForm.vue'
import AuthLayout from '@/components/auth/AuthLayout.vue'
</script>

<template>
  <AuthLayout
    eyebrow="Welcome back"
    title="Pick up where you left off"
    description="Sign in to manage your student profile and upcoming lessons."
  >
    <LoginForm />

    <template #footer>
      New to Student Booking?
      <RouterLink
        to="/signup"
        class="rounded-sm font-medium text-foreground underline-offset-4 transition-smooth hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Create an account
      </RouterLink>
    </template>
  </AuthLayout>
</template>
