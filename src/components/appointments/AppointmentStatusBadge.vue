<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import type { BadgeVariants } from '@/components/ui/badge'
import type { Enums } from '@/types/database'

defineProps<{
  status: Enums<'appointment_status'>
}>()

function badgeVariant(status: Enums<'appointment_status'>): BadgeVariants['variant'] {
  switch (status) {
    case 'confirmed':
      return 'default'
    case 'cancelled':
      return 'destructive'
    case 'completed':
      return 'secondary'
    case 'pending':
      return 'outline'
  }
}

function statusLabel(status: Enums<'appointment_status'>): string {
  return status.charAt(0).toUpperCase() + status.slice(1)
}
</script>

<template>
  <Badge :variant="badgeVariant(status)">
    {{ statusLabel(status) }}
  </Badge>
</template>
