<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface AuthCredentials {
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
}>()

const email = ref('')
const password = ref('')

function submitForm(): void {
  emit('submit', { email: email.value, password: password.value })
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
      <form class="space-y-5" @submit.prevent="submitForm">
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

        <p v-if="errorMessage" role="alert" class="text-sm text-destructive">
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
