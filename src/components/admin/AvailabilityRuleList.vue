<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { AvailabilityRule } from '@/stores/availability'

defineProps<{
  rules: AvailabilityRule[]
  saving: boolean
  loading: boolean
  loadFailed: boolean
}>()

const emit = defineEmits<{
  edit: [rule: AvailabilityRule]
  toggle: [rule: AvailabilityRule]
  delete: [ruleId: string]
}>()

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function formatTime(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(new Date(`1970-01-01T${value}Z`))
}
</script>

<template>
  <div v-if="loading" role="status" aria-label="Loading weekly availability" class="space-y-3">
    <Skeleton class="h-20 w-full" />
    <Skeleton class="h-20 w-full" />
  </div>
  <Card v-else-if="loadFailed" class="border-border/70 bg-card">
    <CardContent class="py-8 text-center text-sm text-muted-foreground">
      Weekly availability could not be loaded.
    </CardContent>
  </Card>
  <div v-else-if="rules.length" class="space-y-3">
    <Card
      v-for="rule in rules"
      :key="rule.id"
      class="border-border/70 bg-card shadow-sm"
      :class="{ 'opacity-60': !rule.is_active }"
    >
      <CardContent class="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="font-medium text-foreground">{{ dayNames[rule.day_of_week] }}</p>
          <p class="mt-1 text-sm text-muted-foreground">
            {{ formatTime(rule.start_time) }} – {{ formatTime(rule.end_time) }}
            <span>· {{ rule.is_active ? 'Active' : 'Inactive' }}</span>
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            class="transition-smooth"
            :disabled="saving"
            @click="emit('toggle', rule)"
          >
            {{ rule.is_active ? 'Disable' : 'Enable' }}
          </Button>
          <Button
            type="button"
            variant="outline"
            class="transition-smooth"
            :disabled="saving"
            @click="emit('edit', rule)"
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="destructive"
            class="transition-smooth"
            :disabled="saving"
            @click="emit('delete', rule.id)"
          >
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
  <Card v-else class="border-border/70 bg-card">
    <CardContent class="py-8 text-center text-sm text-muted-foreground">
      No weekly availability rules yet.
    </CardContent>
  </Card>
</template>
