<script setup lang="ts">
import { computed } from 'vue'
import { CalendarDays, CircleCheck } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAppointmentStore } from '@/stores/appointments'
import { useAuthStore } from '@/stores/auth'
import { useProfileStore } from '@/stores/profile'

const authStore = useAuthStore()
const appointmentStore = useAppointmentStore()
const profileStore = useProfileStore()

const userEmail = computed(
  () => profileStore.profile?.email || authStore.session?.user.email || '',
)
const displayName = computed(
  () =>
    profileStore.profile?.full_name?.trim() ||
    userEmail.value.split('@')[0] ||
    'student',
)
const userRole = computed(() =>
  profileStore.profile?.role === 'teacher' ? 'Teacher' : 'Student',
)
</script>

<template>
  <section id="overview" aria-labelledby="overview-title" class="scroll-mt-24">
    <p class="text-sm font-medium text-primary">Your learning space</p>
    <h1 id="overview-title" class="mt-2 text-3xl font-semibold tracking-tight">
      Welcome back, {{ displayName }}
    </h1>
    <p class="mt-3 max-w-2xl leading-6 text-muted-foreground">
      Keep track of your account and upcoming lessons in one place.
    </p>

    <div class="mt-8 grid gap-4 md:grid-cols-2">
      <Card class="border-border/70 bg-card shadow-sm">
        <CardHeader class="flex-row items-start justify-between space-y-0">
          <div class="space-y-1">
            <CardTitle class="text-base">Account status</CardTitle>
            <CardDescription>Your {{ userRole.toLowerCase() }} account is active.</CardDescription>
          </div>
          <CircleCheck class="size-5 text-primary" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <p class="break-all text-sm font-medium text-foreground">{{ userEmail }}</p>
        </CardContent>
      </Card>

      <Card class="border-border/70 bg-card shadow-sm">
        <CardHeader class="flex-row items-start justify-between space-y-0">
          <div class="space-y-1">
            <CardTitle class="text-base">Upcoming appointments</CardTitle>
            <CardDescription>
              {{
                appointmentStore.loading
                  ? 'Loading your schedule…'
                  : appointmentStore.error
                    ? 'Your schedule is unavailable.'
                    : `${appointmentStore.upcoming.length} future appointments`
              }}
            </CardDescription>
          </div>
          <CalendarDays class="size-5 text-primary" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <RouterLink
            :to="{ name: 'appointments' }"
            class="text-sm font-medium text-foreground underline-offset-4 transition-smooth hover:underline"
          >
            View appointments
          </RouterLink>
        </CardContent>
      </Card>
    </div>
  </section>
</template>
