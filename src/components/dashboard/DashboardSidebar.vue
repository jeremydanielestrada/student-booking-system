<script setup lang="ts">
import { computed } from 'vue'
import { CalendarDays, LayoutDashboard, UserRound } from '@lucide/vue'
import { RouterLink, useRoute } from 'vue-router'
import { cn } from '@/lib/utils'

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  navigate: []
}>()

const route = useRoute()

const navigationItems = [
  { label: 'Overview', hash: '#overview', icon: LayoutDashboard },
  { label: 'Appointments', hash: '#appointments', icon: CalendarDays },
  { label: 'Profile', hash: '#profile', icon: UserRound },
] as const

const activeHash = computed(() => route.hash || '#overview')
</script>

<template>
  <aside
    id="dashboard-sidebar"
    class="border-b bg-card p-4 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:border-r lg:p-5"
    :class="open ? 'block' : 'hidden lg:flex'"
  >
    <RouterLink
      :to="{ name: 'dashboard', hash: '#overview' }"
      class="inline-flex items-center gap-3 rounded-md text-foreground transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      @click="emit('navigate')"
    >
      <span
        class="grid size-10 place-items-center rounded-xl bg-primary text-lg font-bold text-primary-foreground"
        aria-hidden="true"
      >
        S
      </span>
      <span class="text-lg font-semibold tracking-tight">Student Booking</span>
    </RouterLink>

    <p class="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      Workspace
    </p>
    <nav aria-label="Dashboard navigation" class="flex flex-col gap-1">
      <RouterLink
        v-for="item in navigationItems"
        :key="item.hash"
        :to="{ name: 'dashboard', hash: item.hash }"
        :aria-current="activeHash === item.hash ? 'page' : undefined"
        :class="
          cn(
            'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-smooth hover:bg-accent hover:text-accent-foreground',
            activeHash === item.hash && 'bg-accent text-accent-foreground',
          )
        "
        @click="emit('navigate')"
      >
        <component :is="item.icon" class="size-4" aria-hidden="true" />
        {{ item.label }}
      </RouterLink>
    </nav>

    <div class="mt-8 rounded-lg border border-border bg-background p-4 lg:mt-auto">
      <p class="text-sm font-medium text-foreground">Need a lesson?</p>
      <p class="mt-1 text-xs leading-5 text-muted-foreground">
        Appointment booking will be available here soon.
      </p>
    </div>
  </aside>
</template>
