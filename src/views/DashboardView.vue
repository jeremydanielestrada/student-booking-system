<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { CalendarDays, CircleCheck, Clock3 } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAvatarUpload } from '@/composables/useAvatarUpload'
import { useAppointmentStore } from '@/stores/appointments'
import { useAuthStore } from '@/stores/auth'
import { useProfileStore } from '@/stores/profile'

const authStore = useAuthStore()
const appointmentStore = useAppointmentStore()
const profileStore = useProfileStore()
const fullName = ref('')
const timezone = ref('')
const profileFeedback = ref<string | null>(null)
const { selectedFile, previewUrl, validationError, chooseFile, uploadSelected } = useAvatarUpload()

const userEmail = computed(() => profileStore.profile?.email || authStore.session?.user.email || '')
const displayName = computed(
  () => profileStore.profile?.full_name?.trim() || userEmail.value.split('@')[0] || 'student',
)
const userRole = computed(() => (profileStore.profile?.role === 'teacher' ? 'Teacher' : 'Student'))
const memberSince = computed(() => {
  const createdAt = profileStore.profile?.created_at || authStore.session?.user.created_at
  if (!createdAt) return 'Unavailable'

  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(createdAt))
})
const timeZone = computed(
  () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
)
const avatarInitial = computed(() => displayName.value.charAt(0).toUpperCase() || 'S')

watch(
  () => profileStore.profile,
  (profile) => {
    if (!profile) return
    fullName.value = profile.full_name ?? ''
    timezone.value = profile.timezone
  },
  { immediate: true },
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
  if (!profileStore.profile) void profileStore.fetchMine()
  void appointmentStore.fetchMine()
})

async function saveProfile(): Promise<void> {
  profileFeedback.value = null
  profileStore.clearError()
  const saved = await profileStore.updateMine({
    fullName: fullName.value,
    timezone: timezone.value,
  })
  if (saved) profileFeedback.value = 'Your profile details were saved.'
}

function handleAvatarChange(event: Event): void {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) return

  chooseFile(input.files?.[0] ?? null)
  input.value = ''
}

async function uploadAvatar(): Promise<void> {
  profileFeedback.value = null
  const uploaded = await uploadSelected()
  if (uploaded) profileFeedback.value = 'Your profile picture was updated.'
}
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
              <CardDescription
                >Your {{ userRole.toLowerCase() }} account is active.</CardDescription
              >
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

    <section id="appointments" aria-labelledby="appointments-title" class="scroll-mt-24">
      <div class="mb-4">
        <h2 id="appointments-title" class="text-xl font-semibold tracking-tight">
          My appointments
        </h2>
        <p class="mt-1 text-sm text-muted-foreground">
          Your future lessons and their current status.
        </p>
      </div>
      <Card class="border-border/70 bg-card shadow-sm">
        <CardContent class="px-6 py-5">
          <p
            v-if="appointmentStore.loading"
            role="status"
            class="py-5 text-sm text-muted-foreground"
          >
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
      <Card class="w-full border-border/70 bg-card shadow-sm">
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
          <p
            v-else-if="!profileStore.profile"
            role="alert"
            class="mb-4 text-sm text-destructive"
          >
            Your profile information is unavailable.
          </p>
          <p v-if="profileFeedback" role="status" class="mb-4 text-sm text-primary">
            {{ profileFeedback }}
          </p>

          <div
            v-if="profileStore.profile"
            class="grid gap-8 lg:grid-cols-2"
          >
            <div class="space-y-6">
              <dl class="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt class="text-muted-foreground">Email</dt>
                  <dd class="mt-1 break-all font-medium text-foreground">{{ userEmail }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">Member since</dt>
                  <dd class="mt-1 font-medium text-foreground">{{ memberSince }}</dd>
                </div>
                <div>
                  <dt class="text-muted-foreground">Role</dt>
                  <dd class="mt-1 font-medium text-foreground">{{ userRole }}</dd>
                </div>
              </dl>

              <div class="space-y-4 border-t border-border pt-5">
                <Avatar
                  :class="previewUrl ? 'size-24' : 'size-16'"
                  class="border border-border transition-smooth"
                >
                  <AvatarImage
                    :src="previewUrl ?? profileStore.profile.avatar_url ?? undefined"
                    :alt="`${displayName}'s profile picture`"
                  />
                  <AvatarFallback>{{ avatarInitial }}</AvatarFallback>
                </Avatar>
                <p aria-live="polite" class="text-sm font-medium text-foreground">
                  {{ previewUrl ? 'Previewing selected picture' : 'Current profile picture' }}
                </p>
                <div class="space-y-2">
                  <Label for="profile-avatar">Profile picture</Label>
                  <Input
                    id="profile-avatar"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    :disabled="profileStore.saving"
                    class="transition-smooth"
                    @change="handleAvatarChange"
                  />
                </div>
                <p class="text-xs text-muted-foreground">
                  JPEG, PNG, or WebP; maximum file size 2 MB.
                </p>
                <p v-if="selectedFile" class="truncate text-sm text-muted-foreground">
                  Selected: {{ selectedFile.name }}
                </p>
                <p v-if="validationError" role="alert" class="text-sm text-destructive">
                  {{ validationError }}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  class="transition-smooth"
                  :disabled="profileStore.saving || !selectedFile"
                  @click="uploadAvatar"
                >
                  {{ profileStore.saving ? 'Uploading…' : 'Upload picture' }}
                </Button>
              </div>
            </div>

            <form
              class="space-y-5 lg:border-l lg:border-border lg:pl-8"
              @submit.prevent="saveProfile"
            >
              <div class="space-y-2">
                <Label for="profile-full-name">Full name</Label>
                <Input
                  id="profile-full-name"
                  v-model="fullName"
                  autocomplete="name"
                  required
                  :disabled="profileStore.saving"
                  class="transition-smooth"
                />
              </div>

              <div class="space-y-2">
                <Label for="profile-timezone">Timezone</Label>
                <Input
                  id="profile-timezone"
                  v-model="timezone"
                  autocomplete="off"
                  placeholder="America/Los_Angeles"
                  required
                  :disabled="profileStore.saving"
                  class="transition-smooth"
                />
                <p class="text-xs text-muted-foreground">
                  Use an IANA timezone, for example America/Los_Angeles.
                </p>
              </div>

              <Button type="submit" class="transition-smooth" :disabled="profileStore.saving">
                {{ profileStore.saving ? 'Saving…' : 'Save profile' }}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </section>
  </div>
</template>
