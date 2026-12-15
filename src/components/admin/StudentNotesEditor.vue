<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

defineProps<{
  modelValue: string
  saving: boolean
  error: string | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  save: []
}>()
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader>
      <CardTitle>Private student notes</CardTitle>
      <CardDescription>Only teachers can access these notes.</CardDescription>
    </CardHeader>
    <CardContent>
      <form class="space-y-3" @submit.prevent="emit('save')">
        <Label for="student-private-notes">Notes</Label>
        <Textarea
          id="student-private-notes"
          :model-value="modelValue"
          placeholder="Keep notes to help prepare for future lessons."
          :disabled="saving"
          @update:model-value="emit('update:modelValue', String($event))"
        />
        <p v-if="error" role="alert" class="text-sm text-destructive">{{ error }}</p>
        <Button type="submit" class="transition-smooth" :disabled="saving">
          {{ saving ? 'Saving…' : 'Save notes' }}
        </Button>
      </form>
    </CardContent>
  </Card>
</template>
