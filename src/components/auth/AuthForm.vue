<script setup lang="ts">
import { ref, watch } from 'vue'
import { Eye, EyeOff, Loader2Icon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface AuthCredentials {
  fullName?: string
  email: string
  password: string
}

const props = withDefaults(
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
const passwordVisible = ref(false)
const confirmPasswordVisible = ref(false)
const validationError = ref<string | null>(null)

watch([fullName, email, password, confirmPassword], () => {
  validationError.value = null
  emit('clearError')
})

function submitForm(): void {
  validationError.value = null

  if (props.mode === 'signup' && !fullName.value.trim()) {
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

  if (props.mode === 'signup' && password.value !== confirmPassword.value) {
    validationError.value = 'The passwords do not match.'
    return
  }

  emit('submit', {
    ...(props.mode === 'signup' ? { fullName: fullName.value.trim() } : {}),
    email: normalizedEmail,
    password: password.value,
  })
}
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader class="space-y-1">
      <CardTitle class="text-xl">
        {{ props.mode === 'login' ? 'Sign in to your account' : 'Create your account' }}
      </CardTitle>
      <CardDescription>
        {{
          props.mode === 'login'
            ? 'Use the email and password linked to your student account.'
            : 'Create a student account to manage your lessons.'
        }}
      </CardDescription>
    </CardHeader>
    <CardContent>
      <form class="space-y-5" novalidate @submit.prevent="submitForm">
        <div v-if="props.mode === 'signup'" class="space-y-2">
          <Label for="full-name">Full name</Label>
          <Input
            id="full-name"
            v-model="fullName"
            autocomplete="name"
            placeholder="Your full name"
            required
            :disabled="props.loading"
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
            :disabled="props.loading"
            class="transition-smooth"
          />
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between gap-3">
            <Label for="password">Password</Label>
          </div>
          <div class="relative">
            <Input
              id="password"
              v-model="password"
              :type="passwordVisible ? 'text' : 'password'"
              :autocomplete="props.mode === 'login' ? 'current-password' : 'new-password'"
              :placeholder="props.mode === 'login' ? 'Enter your password' : 'Create a password'"
              required
              :disabled="props.loading"
              class="pr-10 transition-smooth"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              class="absolute right-0 top-0 transition-smooth"
              :aria-label="passwordVisible ? 'Hide password' : 'Show password'"
              :aria-pressed="passwordVisible"
              :disabled="props.loading"
              @click="passwordVisible = !passwordVisible"
            >
              <EyeOff v-if="passwordVisible" class="size-4" aria-hidden="true" />
              <Eye v-else class="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div v-if="props.mode === 'signup'" class="space-y-2">
          <Label for="confirm-password">Confirm password</Label>
          <div class="relative">
            <Input
              id="confirm-password"
              v-model="confirmPassword"
              :type="confirmPasswordVisible ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Re-enter your password"
              required
              :disabled="props.loading"
              class="pr-10 transition-smooth"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              class="absolute right-0 top-0 transition-smooth"
              :aria-label="
                confirmPasswordVisible ? 'Hide confirm password' : 'Show confirm password'
              "
              :aria-pressed="confirmPasswordVisible"
              :disabled="props.loading"
              @click="confirmPasswordVisible = !confirmPasswordVisible"
            >
              <EyeOff v-if="confirmPasswordVisible" class="size-4" aria-hidden="true" />
              <Eye v-else class="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <p v-if="validationError" role="alert" class="text-sm text-destructive">
          {{ validationError }}
        </p>
        <p v-else-if="props.errorMessage" role="alert" class="text-sm text-destructive">
          {{ props.errorMessage }}
        </p>
        <p v-if="props.successMessage" role="status" class="text-sm text-primary">
          {{ props.successMessage }}
        </p>

        <Button
          type="submit"
          class="w-full transition-smooth cursor-pointer"
          :disabled="props.loading"
          :aria-busy="props.loading"
        >
          <Loader2Icon v-if="props.loading" class="size-4 animate-spin" aria-hidden="true" />
          <span v-if="props.loading" class="sr-only">
            {{ props.mode === 'login' ? 'Signing in…' : 'Creating account…' }}
          </span>
          <template v-else>
            {{ props.mode === 'login' ? 'Sign in' : 'Create account' }}
          </template>
        </Button>
      </form>
    </CardContent>
  </Card>
</template>
