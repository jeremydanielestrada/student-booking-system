<script setup lang="ts">
import type { Component } from 'vue'
import {
  CalendarDays,
  CalendarPlus,
  CalendarRange,
  ClipboardList,
  Clock3,
  LayoutDashboard,
  UsersRound,
  X,
} from '@lucide/vue'
import { RouterLink, useRoute } from 'vue-router'
import type { RouteLocationRaw } from 'vue-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useProfileStore } from '@/stores/profile'
import { computed } from 'vue'

interface NavigationItem {
  label: string
  to: RouteLocationRaw
  routeName: string
  icon: Component
  hash?: string
}

const emit = defineEmits<{
  navigate: []
  close: []
}>()

const route = useRoute()
const profileStore = useProfileStore()

const studentNavigationItems: NavigationItem[] = [
  { label: 'Overview', to: { name: 'dashboard' }, routeName: 'dashboard', icon: LayoutDashboard },
  { label: 'Book a lesson', to: { name: 'booking' }, routeName: 'booking', icon: CalendarPlus },
  {
    label: 'My appointments',
    to: { name: 'appointments' },
    routeName: 'appointments',
    icon: CalendarDays,
  },
]
const teacherNavigationItems: NavigationItem[] = [
  {
    label: 'Students',
    to: { name: 'teacher-students' },
    routeName: 'teacher-students',
    icon: UsersRound,
  },
  {
    label: 'Weekly availability',
    to: { name: 'teacher-availability' },
    routeName: 'teacher-availability',
    icon: CalendarRange,
  },
  {
    label: 'Time off',
    to: { name: 'teacher-time-off' },
    routeName: 'teacher-time-off',
    icon: Clock3,
  },
  {
    label: 'Manage appointments',
    to: { name: 'teacher-appointments' },
    routeName: 'teacher-appointments',
    icon: ClipboardList,
  },
]
const navigationItems = computed<NavigationItem[]>(() =>
  profileStore.profile?.role === 'teacher'
    ? [...studentNavigationItems, ...teacherNavigationItems]
    : studentNavigationItems,
)

function isActive(item: NavigationItem): boolean {
  if (route.name !== item.routeName) return false
  if (item.hash) return route.hash === item.hash

  return true
}
</script>

<template>
  <aside
    id="dashboard-sidebar"
    class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto border-r bg-card p-4 shadow-lg transition-smooth lg:z-30 lg:p-5 lg:shadow-none"
  >
    <div class="mb-8 flex items-center justify-between">
      <RouterLink
        :to="{ name: 'dashboard', hash: '#overview' }"
        class="inline-flex items-center gap-3 rounded-md text-foreground transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        @click="emit('navigate')"
      >
        <img
          src="/logo/booking-logo-transparent.png"
          alt=""
          class="h-10 w-14 shrink-0 object-contain"
        />
        <span class="text-lg font-semibold tracking-tight">Student Booking</span>
      </RouterLink>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        class="transition-smooth lg:hidden"
        aria-label="Close dashboard navigation"
        @click="emit('close')"
      >
        <X class="size-4" aria-hidden="true" />
      </Button>
    </div>

    <p class="mb-3 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      Workspace
    </p>
    <nav aria-label="Dashboard navigation" class="flex flex-col gap-1">
      <RouterLink
        v-for="item in navigationItems"
        :key="item.label"
        :to="item.to"
        :aria-current="isActive(item) ? 'page' : undefined"
        :class="
          cn(
            'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-smooth hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            isActive(item) && 'bg-accent text-accent-foreground',
          )
        "
        @click="emit('navigate')"
      >
        <component :is="item.icon" class="size-4" aria-hidden="true" />
        {{ item.label }}
      </RouterLink>
    </nav>

    <div
      v-if="profileStore.profile?.role !== 'teacher'"
      class="mt-8 rounded-lg border border-border bg-background p-4 lg:mt-auto"
    >
      <p class="text-sm font-medium text-foreground">Need a lesson?</p>
      <RouterLink
        :to="{ name: 'booking' }"
        class="mt-2 inline-flex rounded-sm text-sm font-medium text-foreground underline-offset-4 transition-smooth hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        @click="emit('navigate')"
      >
        Book a lesson
      </RouterLink>
    </div>
  </aside>
</template>
