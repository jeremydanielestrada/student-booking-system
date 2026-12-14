<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import AvatarUploader from '@/components/profile/AvatarUploader.vue'
import ProfileDetailsForm from '@/components/profile/ProfileDetailsForm.vue'
import ProfileMetadata from '@/components/profile/ProfileMetadata.vue'
import { useAvatarUpload } from '@/composables/useAvatarUpload'
import { useProfileStore } from '@/stores/profile'
import type { Enums } from '@/types/database'

const profileStore = useProfileStore()
const fullName = ref('')
const timezone = ref('')
const feedback = ref<string | null>(null)
const { selectedFile, previewUrl, validationError, chooseFile, uploadSelected } = useAvatarUpload()

const displayName = computed(
  () => profileStore.profile?.full_name?.trim() || profileStore.profile?.email || 'Student',
)
const avatarInitial = computed(() => displayName.value.charAt(0).toUpperCase() || 'S')
const memberSince = computed(() => {
  const createdAt = profileStore.profile?.created_at
  return createdAt
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(createdAt))
    : 'Unavailable'
})
const role = computed<Enums<'user_role'>>(() => profileStore.profile?.role ?? 'student')

watch(
  () => profileStore.profile,
  (profile) => {
    if (!profile) return
    fullName.value = profile.full_name ?? ''
    timezone.value = profile.timezone
  },
  { immediate: true },
)

onMounted(() => {
  void loadProfile()
})

async function loadProfile(): Promise<void> {
  if (profileStore.profile) return
  await profileStore.fetchMine()
  if (profileStore.error) toast.error(profileStore.error)
}

async function saveProfile(): Promise<void> {
  feedback.value = null
  profileStore.clearError()
  const saved = await profileStore.updateMine({
    fullName: fullName.value,
    timezone: timezone.value,
  })
  if (saved) {
    feedback.value = 'Your profile details were saved.'
    toast.success(feedback.value)
  } else {
    toast.error(profileStore.error || 'Unable to save your profile.')
  }
}

async function uploadAvatar(): Promise<void> {
  feedback.value = null
  const uploaded = await uploadSelected()
  if (uploaded) {
    feedback.value = 'Your profile picture was updated.'
    toast.success(feedback.value)
  } else {
    toast.error(
      profileStore.error || validationError.value || 'Unable to update your profile picture.',
    )
  }
}
</script>

<template>
  <section id="profile" aria-labelledby="profile-title" class="scroll-mt-24">
    <div class="mb-4">
      <h2 id="profile-title" class="text-xl font-semibold tracking-tight">Profile</h2>
      <p class="mt-1 text-sm text-muted-foreground">Information from your authenticated account.</p>
    </div>
    <Card class="w-full border-border/70 bg-card shadow-sm">
      <CardHeader>
        <CardTitle class="break-all text-base">
          {{ profileStore.profile?.full_name || profileStore.profile?.email }}
        </CardTitle>
        <CardDescription>
          {{ profileStore.profile?.role === 'teacher' ? 'Teacher' : 'Student' }} account
        </CardDescription>
      </CardHeader>
      <CardContent class="border-t border-border pt-5">
        <div
          v-if="profileStore.loading"
          role="status"
          aria-label="Loading your profile"
          class="mb-4 space-y-3"
        >
          <Skeleton class="h-5 w-2/3" />
          <Skeleton class="h-10 w-full" />
          <Skeleton class="h-10 w-full" />
        </div>
        <p v-else-if="profileStore.error" role="alert" class="mb-4 text-sm text-destructive">
          {{ profileStore.error }}
        </p>
        <p v-else-if="!profileStore.profile" role="alert" class="mb-4 text-sm text-destructive">
          Your profile information is unavailable.
        </p>
        <p v-if="feedback" role="status" class="mb-4 text-sm text-primary">
          {{ feedback }}
        </p>

        <div v-if="profileStore.profile" class="grid gap-8 lg:grid-cols-2">
          <div class="space-y-6">
            <ProfileMetadata
              :email="profileStore.profile.email"
              :member-since="memberSince"
              :role="role === 'teacher' ? 'Teacher' : 'Student'"
            />

            <AvatarUploader
              :avatar-url="profileStore.profile.avatar_url"
              :preview-url="previewUrl"
              :display-name="displayName"
              :avatar-initial="avatarInitial"
              :selected-file-name="selectedFile?.name ?? null"
              :validation-error="validationError"
              :saving="profileStore.saving"
              @select-file="chooseFile"
              @upload="uploadAvatar"
            />
          </div>

          <ProfileDetailsForm
            :full-name="fullName"
            :timezone="timezone"
            :saving="profileStore.saving"
            @update:full-name="fullName = $event"
            @update:timezone="timezone = $event"
            @submit="saveProfile"
          />
        </div>
      </CardContent>
    </Card>
  </section>
</template>
