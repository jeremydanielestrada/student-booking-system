<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { CalendarDays, CircleCheck, Clock3 } from '@lucide/vue'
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
const memberSince = computed(() => {
  const createdAt = profileStore.profile?.created_at || authStore.session?.user.created_at
  if (!createdAt) return 'Unavailable'

  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(createdAt))
})
const timeZone = computed(
  () =>
    profileStore.profile?.timezone ||
    Intl.DateTimeFormat().resolvedOptions().timeZone,
)

function formatAppointmentRange(startAt: string, endAt: string): string {
  const formatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timeZone.value,
  })

  return `${formatter.format(new Date(startAt))} – ${formatter.format(new Date(endAt))}`
}

onMounted(() => {
  void Promise.all([profileStore.fetchMine(), appointmentStore.fetchUpcoming()])
})
</script>

<template>
  <div class="space-y-10">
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
                      : `${appointmentStore.upcoming.length} upcoming`
                }}
              </CardDescription>
            </div>
            <CalendarDays class="size-5 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <RouterLink
              :to="{ name: 'dashboard', hash: '#appointments' }"
              class="text-sm font-medium text-foreground underline-offset-4 transition-smooth hover:underline"
            >
              View appointments
            </RouterLink>
          </CardContent>
        </Card>
      </div>
    </section>

    <section id="appointments" aria-labelledby="appointments-title" class="scroll-mt-24">
      <div class="mb-4">
        <h2 id="appointments-title" class="text-xl font-semibold tracking-tight">
          My appointments
        </h2>
        <p class="mt-1 text-sm text-muted-foreground">
          Your upcoming confirmed and pending lessons.
        </p>
      </div>
      <Card class="border-border/70 bg-card shadow-sm">
        <CardContent class="px-6 py-5">
          <p v-if="appointmentStore.loading" role="status" class="py-5 text-sm text-muted-foreground">
            Loading your appointments…
          </p>
          <p v-else-if="appointmentStore.error" role="alert" class="py-5 text-sm text-destructive">
            {{ appointmentStore.error }}
          </p>
          <div
            v-else-if="appointmentStore.upcoming.length === 0"
            class="flex flex-col items-center py-5 text-center"
          >
            <CalendarDays class="size-8 text-muted-foreground" aria-hidden="true" />
            <p class="mt-4 font-medium text-foreground">No upcoming appointments</p>
            <p class="mt-1 max-w-md text-sm leading-6 text-muted-foreground">
              When you book a lesson, it will appear here.
            </p>
          </div>
          <ul v-else class="divide-y divide-border">
            <li
              v-for="appointment in appointmentStore.upcoming"
              :key="appointment.id"
              class="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div class="min-w-0">
                <p class="font-medium text-foreground">
                  {{ appointment.topic || 'Lesson' }}
                </p>
                <p class="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock3 class="size-4 shrink-0" aria-hidden="true" />
                  {{ formatAppointmentRange(appointment.start_at, appointment.end_at) }}
                </p>
              </div>
              <span
                class="w-fit rounded-full bg-secondary px-2.5 py-1 text-xs font-medium capitalize text-secondary-foreground"
              >
                {{ appointment.status }}
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </section>

    <section id="profile" aria-labelledby="profile-title" class="scroll-mt-24">
      <div class="mb-4">
        <h2 id="profile-title" class="text-xl font-semibold tracking-tight">Profile</h2>
        <p class="mt-1 text-sm text-muted-foreground">
          Information from your authenticated account.
        </p>
      </div>
      <Card class="max-w-2xl border-border/70 bg-card shadow-sm">
        <CardHeader>
          <CardTitle class="break-all text-base">
            {{ profileStore.profile?.full_name || userEmail }}
          </CardTitle>
          <CardDescription>{{ userRole }} account</CardDescription>
        </CardHeader>
        <CardContent class="border-t border-border pt-5">
          <p v-if="profileStore.loading" role="status" class="mb-4 text-sm text-muted-foreground">
            Loading your profile…
          </p>
          <p v-else-if="profileStore.error" role="alert" class="mb-4 text-sm text-destructive">
            {{ profileStore.error }}
          </p>
          <dl class="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt class="text-muted-foreground">Email</dt>
              <dd class="mt-1 break-all font-medium text-foreground">{{ userEmail }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Member since</dt>
              <dd class="mt-1 font-medium text-foreground">{{ memberSince }}</dd>
            </div>
            <div v-if="profileStore.profile">
              <dt class="text-muted-foreground">Timezone</dt>
              <dd class="mt-1 font-medium text-foreground">
                {{ profileStore.profile.timezone }}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </section>
  </div>
</template>
