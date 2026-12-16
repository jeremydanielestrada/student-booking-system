<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore } from '@/stores/auth'

const isSignedIn = computed(() => Boolean(useAuthStore().session))
</script>

<template>
  <main
    class="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground"
  >
    <Card class="w-full max-w-lg border-border/70 bg-card shadow-sm">
      <CardHeader class="text-center">
        <p class="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Error 404</p>
        <CardTitle class="text-3xl">Page not found</CardTitle>
        <CardDescription>
          The page you’re looking for doesn’t exist or may have moved.
        </CardDescription>
      </CardHeader>
      <CardContent class="flex justify-center">
        <Button as-child class="transition-smooth">
          <RouterLink :to="{ name: isSignedIn ? 'dashboard' : 'login' }">
            {{ isSignedIn ? 'Return to dashboard' : 'Log in' }}
          </RouterLink>
        </Button>
      </CardContent>
    </Card>
  </main>
</template>
