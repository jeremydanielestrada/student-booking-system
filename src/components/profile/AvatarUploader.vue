<script setup lang="ts">
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

defineProps<{
  avatarUrl: string | null
  previewUrl: string | null
  displayName: string
  avatarInitial: string
  selectedFileName: string | null
  validationError: string | null
  saving: boolean
}>()

const emit = defineEmits<{
  selectFile: [file: File | null]
  upload: []
}>()

function handleFileChange(event: Event): void {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) return

  emit('selectFile', input.files?.[0] ?? null)
  input.value = ''
}
</script>

<template>
  <div class="space-y-4 border-t border-border pt-5">
    <Avatar
      :class="previewUrl ? 'size-24' : 'size-16'"
      class="border border-border transition-smooth"
    >
      <AvatarImage
        v-if="previewUrl || avatarUrl"
        :src="previewUrl || avatarUrl || ''"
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
        :disabled="saving"
        class="transition-smooth"
        @change="handleFileChange"
      />
    </div>
    <p class="text-xs text-muted-foreground">JPEG, PNG, or WebP; maximum file size 2 MB.</p>
    <p v-if="selectedFileName" class="truncate text-sm text-muted-foreground">
      Selected: {{ selectedFileName }}
    </p>
    <p v-if="validationError" role="alert" class="text-sm text-destructive">
      {{ validationError }}
    </p>
    <Button
      type="button"
      variant="outline"
      class="transition-smooth"
      :disabled="saving || !selectedFileName"
      @click="emit('upload')"
    >
      {{ saving ? 'Uploading…' : 'Upload picture' }}
    </Button>
  </div>
</template>
