<script setup lang="ts">
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { StudentProfile } from '@/stores/students'

defineProps<{
  student: StudentProfile
  bookingCount: number
}>()

function formatJoinDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value))
}
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader>
      <div class="flex items-center gap-4">
        <Avatar class="size-14 border border-border">
          <AvatarImage v-if="student.avatar_url" :src="student.avatar_url" alt="" />
          <AvatarFallback>
            {{ student.full_name?.trim().charAt(0).toUpperCase() || 'S' }}
          </AvatarFallback>
        </Avatar>
        <div class="min-w-0">
          <CardTitle class="truncate">{{ student.full_name || 'Unnamed student' }}</CardTitle>
          <p class="mt-1 break-all text-sm text-muted-foreground">
            {{ student.email || 'No email address' }}
          </p>
        </div>
      </div>
    </CardHeader>
    <CardContent class="grid gap-4 sm:grid-cols-3">
      <div>
        <p class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Joined</p>
        <p class="mt-1 text-sm">{{ formatJoinDate(student.created_at) }}</p>
      </div>
      <div>
        <p class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Timezone</p>
        <p class="mt-1 text-sm">{{ student.timezone }}</p>
      </div>
      <div>
        <p class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Bookings</p>
        <p class="mt-1 text-sm">{{ bookingCount }}</p>
      </div>
    </CardContent>
  </Card>
</template>
