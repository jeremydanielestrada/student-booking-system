<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

defineProps<{
  fullName: string
  timezone: string
  saving: boolean
}>()

const emit = defineEmits<{
  'update:fullName': [value: string]
  'update:timezone': [value: string]
  submit: []
}>()
</script>

<template>
  <form class="space-y-5 lg:border-l lg:border-border lg:pl-8" @submit.prevent="emit('submit')">
    <div class="space-y-2">
      <Label for="profile-full-name">Full name</Label>
      <Input
        id="profile-full-name"
        :model-value="fullName"
        autocomplete="name"
        required
        :disabled="saving"
        class="transition-smooth"
        @update:model-value="emit('update:fullName', String($event))"
      />
    </div>

    <div class="space-y-2">
      <Label for="profile-timezone">Timezone</Label>
      <Input
        id="profile-timezone"
        :model-value="timezone"
        autocomplete="off"
        placeholder="America/Los_Angeles"
        required
        :disabled="saving"
        class="transition-smooth"
        @update:model-value="emit('update:timezone', String($event))"
      />
      <p class="text-xs text-muted-foreground">
        Use an IANA timezone, for example America/Los_Angeles.
      </p>
    </div>

    <Button type="submit" class="transition-smooth" :disabled="saving">
      {{ saving ? 'Saving…' : 'Save profile' }}
    </Button>
  </form>
</template>
