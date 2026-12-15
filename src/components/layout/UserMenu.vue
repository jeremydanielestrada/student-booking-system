<script setup lang="ts">
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'reka-ui'

defineProps<{
  avatarUrl: string | null
  name: string
  role: string
  initial: string
  signingOut: boolean
}>()

const emit = defineEmits<{
  'sign-out': []
}>()
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger as-child>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        class="size-10 rounded-full transition-smooth cursor-pointer"
        aria-label="Open account menu"
      >
        <Avatar class="size-9 border border-border">
          <AvatarImage v-if="avatarUrl" :src="avatarUrl" alt="" />
          <AvatarFallback>{{ initial }}</AvatarFallback>
        </Avatar>
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuPortal>
      <DropdownMenuContent
        align="center"
        side="bottom"
        :side-offset="8"
        class="z-50 sm:w-48 w-40 rounded-md border border-border bg-popover p-2 text-popover-foreground shadow-md outline-none"
      >
        <DropdownMenuLabel class="px-2 py-1.5 text-center font-normal">
          <p class="truncate text-sm font-medium">{{ name }}</p>
          <p class="truncate text-xs text-muted-foreground">{{ role }}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator class="my-1 h-px bg-border" />
        <DropdownMenuItem
          :disabled="signingOut"
          class="relative flex cursor-default select-none items-center justify-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
          @select="emit('sign-out')"
        >
          {{ signingOut ? 'Signing out…' : 'Sign out' }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
