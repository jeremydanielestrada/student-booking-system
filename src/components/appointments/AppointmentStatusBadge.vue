<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import type { Enums } from '@/types/database'

defineProps<{
  status: Enums<'appointment_status'>
}>()

function statusClass(status: Enums<'appointment_status'>): string {
  switch (status) {
    case 'confirmed':
      return 'border-status-confirmed/40 bg-status-confirmed/10 text-status-confirmed'
    case 'cancelled':
      return 'border-destructive/40 bg-destructive/10 text-destructive'
    case 'completed':
      return 'border-status-completed/40 bg-status-completed/10 text-status-completed'
    case 'pending':
      return 'border-status-pending/40 bg-status-pending/10 text-status-pending'
  }
}

function statusLabel(status: Enums<'appointment_status'>): string {
  return status.charAt(0).toUpperCase() + status.slice(1)
}
</script>

<template>
  <Badge variant="outline" :class="statusClass(status)">
    {{ statusLabel(status) }}
  </Badge>
</template>
