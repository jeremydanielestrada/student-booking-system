<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { TimeOff } from '@/stores/timeOff'

defineProps<{
  entries: TimeOff[]
  timezone: string
  saving: boolean
  loading: boolean
  loadFailed: boolean
}>()

const emit = defineEmits<{
  remove: [entryId: string]
}>()

function formatRange(startAt: string, endAt: string, timezone: string): string {
  const formatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
  })
  return `${formatter.format(new Date(startAt))} – ${formatter.format(new Date(endAt))}`
}
</script>

<template>
  <div v-if="loading" role="status" aria-label="Loading blocked times" class="space-y-3">
    <Skeleton class="h-20 w-full" />
    <Skeleton class="h-20 w-full" />
  </div>
  <Card v-else-if="loadFailed" class="border-border/70 bg-card">
    <CardContent class="py-8 text-center text-sm text-muted-foreground">
      Blocked times could not be loaded.
    </CardContent>
  </Card>
  <div v-else-if="entries.length" class="space-y-3">
    <Card v-for="entry in entries" :key="entry.id" class="border-border/70 bg-card shadow-sm">
      <CardContent class="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="font-medium text-foreground">
            {{ entry.reason || 'Unavailable' }}
          </p>
          <p class="mt-1 text-sm text-muted-foreground">
            {{ formatRange(entry.start_at, entry.end_at, timezone) }}
          </p>
        </div>
        <Button
          type="button"
          variant="destructive"
          class="transition-smooth"
          :disabled="saving"
          @click="emit('remove', entry.id)"
        >
          Remove
        </Button>
      </CardContent>
    </Card>
  </div>
  <Card v-else class="border-border/70 bg-card">
    <CardContent class="py-8 text-center text-sm text-muted-foreground">
      No blocked date ranges.
    </CardContent>
  </Card>
</template>
