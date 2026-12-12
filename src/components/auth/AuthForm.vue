<script setup lang="ts">
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface AuthCredentials {
  fullName?: string
  email: string
  password: string
}

withDefaults(
  defineProps<{
    mode: 'login' | 'signup'
    loading: boolean
    errorMessage?: string | null
    successMessage?: string | null
  }>(),
  {
    errorMessage: null,
    successMessage: null,
  },
)

const emit = defineEmits<{
  submit: [credentials: AuthCredentials]
  clearError: []
}>()

const email = ref('')
const fullName = ref('')
const password = ref('')
const confirmPassword = ref('')
const validationError = ref<string | null>(null)

watch([fullName, email, password, confirmPassword], () => {
  validationError.value = null
  emit('clearError')
})

function submitForm(): void {
  validationError.value = null

  if (mode === 'signup' && !fullName.value.trim()) {
    validationError.value = 'Enter your full name.'
    return
  }

  const normalizedEmail = email.value.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    validationError.value = 'Enter a valid email address.'
    return
  }

  if (!password.value) {
    validationError.value = 'Enter your password.'
    return
  }

  if (mode === 'signup' && password.value !== confirmPassword.value) {
    validationError.value = 'The passwords do not match.'
    return
  }

  emit('submit', {
    ...(mode === 'signup' ? { fullName: fullName.value.trim() } : {}),
    email: normalizedEmail,
    password: password.value,
  })
}
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader class="space-y-1">
      <CardTitle class="text-xl">
        {{ mode === 'login' ? 'Sign in to your account' : 'Create your account' }}
      </CardTitle>
      <CardDescription>
        {{
          mode === 'login'
            ? 'Use the email and password linked to your student account.'
            : 'Create a student account to manage your lessons.'
        }}
      </CardDescription>
    </CardHeader>
    <CardContent>
      <form class="space-y-5" novalidate @submit.prevent="submitForm">
        <div v-if="mode === 'signup'" class="space-y-2">
          <Label for="full-name">Full name</Label>
          <Input
            id="full-name"
            v-model="fullName"
            autocomplete="name"
            placeholder="Your full name"
            required
            :disabled="loading"
            class="transition-smooth"
          />
        </div>

        <div class="space-y-2">
          <Label for="email">Email address</Label>
          <Input
            id="email"
            v-model="email"
            type="email"
            autocomplete="email"
            placeholder="you@example.com"
            required
            :disabled="loading"
            class="transition-smooth"
          />
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between gap-3">
            <Label for="password">Password</Label>
          </div>
          <Input
            id="password"
            v-model="password"
            type="password"
            :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
            :placeholder="mode === 'login' ? 'Enter your password' : 'Create a password'"
            required
            :disabled="loading"
            class="transition-smooth"
          />
        </div>

        <div v-if="mode === 'signup'" class="space-y-2">
          <Label for="confirm-password">Confirm password</Label>
          <Input
            id="confirm-password"
            v-model="confirmPassword"
            type="password"
            autocomplete="new-password"
            placeholder="Re-enter your password"
            required
            :disabled="loading"
            class="transition-smooth"
          />
        </div>

        <p v-if="validationError" role="alert" class="text-sm text-destructive">
          {{ validationError }}
        </p>
        <p v-else-if="errorMessage" role="alert" class="text-sm text-destructive">
          {{ errorMessage }}
        </p>
        <p v-if="successMessage" role="status" class="text-sm text-primary">
          {{ successMessage }}
        </p>

        <Button
          type="submit"
          class="w-full transition-smooth"
          :disabled="loading"
        >
          {{ loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account' }}
        </Button>
      </form>
    </CardContent>
  </Card>
</template>
