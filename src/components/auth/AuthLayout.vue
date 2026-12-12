<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { useTheme } from '@/composables/useTheme'

defineProps<{
  eyebrow: string
  title: string
  description: string
}>()

const { theme, toggleTheme } = useTheme()
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
    <div class="w-full max-w-md">
      <div class="mb-4 flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          class="transition-smooth"
          :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
          :aria-pressed="theme === 'dark'"
          @click="toggleTheme"
        >
          {{ theme === 'dark' ? 'Light theme' : 'Dark theme' }}
        </Button>
      </div>
      <header class="mb-8 text-center">
        <RouterLink
          to="/login"
          class="inline-flex items-center gap-3 rounded-md text-foreground transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            class="grid size-10 place-items-center rounded-xl bg-primary text-lg font-bold text-primary-foreground"
            aria-hidden="true"
          >
            S
          </span>
          <span class="text-lg font-semibold tracking-tight">Student Booking</span>
        </RouterLink>
        <p class="mt-8 text-sm font-medium text-primary">{{ eyebrow }}</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight">{{ title }}</h1>
        <p class="mt-3 text-sm leading-6 text-muted-foreground">{{ description }}</p>
      </header>

      <slot />

      <footer class="mt-6 text-center text-xs leading-5 text-muted-foreground">
        <slot name="footer" />
      </footer>
    </div>
  </main>
</template>
