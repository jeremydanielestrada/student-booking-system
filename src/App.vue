<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useTheme } from '@/composables/useTheme'
import { Toaster } from '@/components/ui/sonner'

useTheme().initializeTheme()
</script>

<template>
  <RouterView v-slot="{ Component }">
    <Transition name="route" mode="out-in">
      <component :is="Component" />
    </Transition>
  </RouterView>
  <Toaster position="top-right" rich-colors close-button />
</template>
