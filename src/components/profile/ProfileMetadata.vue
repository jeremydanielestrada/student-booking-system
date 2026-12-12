<script setup lang="ts">
defineProps<{
  email: string | null
  memberSince: string
  role: string
}>()
</script>

<template>
  <dl class="grid gap-4 text-sm sm:grid-cols-2">
    <div>
      <dt class="text-muted-foreground">Email</dt>
      <dd class="mt-1 break-all font-medium text-foreground">{{ email }}</dd>
    </div>
    <div>
      <dt class="text-muted-foreground">Member since</dt>
      <dd class="mt-1 font-medium text-foreground">{{ memberSince }}</dd>
    </div>
    <div>
      <dt class="text-muted-foreground">Role</dt>
      <dd class="mt-1 font-medium text-foreground">{{ role }}</dd>
    </div>
  </dl>
</template>
