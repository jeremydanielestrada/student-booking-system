<script setup lang="ts">
import { Moon, Sun } from '@lucide/vue'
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
  <main class="flex min-h-screen w-full flex-col bg-background text-foreground">
    <nav
      aria-label="Main navigation"
      class="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8"
    >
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

      <Button
        type="button"
        variant="ghost"
        size="icon"
        class="transition-smooth"
        :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
        :aria-pressed="theme === 'dark'"
        @click="toggleTheme"
      >
        <Sun v-if="theme === 'dark'" class="size-4" aria-hidden="true" />
        <Moon v-else class="size-4" aria-hidden="true" />
      </Button>
    </nav>

    <section class="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
      <div class="w-full max-w-md">
        <header class="mb-8 text-center">
          <p class="text-sm font-medium text-primary">{{ eyebrow }}</p>
          <h1 class="mt-2 text-3xl font-semibold tracking-tight">{{ title }}</h1>
          <p class="mt-3 text-sm leading-6 text-muted-foreground">{{ description }}</p>
        </header>

        <slot />

        <footer class="mt-6 text-center text-xs leading-5 text-muted-foreground">
          <slot name="footer" />
        </footer>
      </div>
    </section>
  </main>
</template>
