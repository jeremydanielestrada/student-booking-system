<script setup lang="ts">
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { BookingSlot } from '@/composables/useBookingSlots'
import type { BookingDetails } from '@/stores/appointments'

type BookingFormDetails = Pick<BookingDetails, 'topic' | 'notes'>

const props = defineProps<{
  open: boolean
  selectedSlot: BookingSlot | null
  selectedDateLabel: string
  saving: boolean
  error: string | null
}>()

const emit = defineEmits<{
  'update:open': [open: boolean]
  confirm: [details: BookingFormDetails]
}>()

const topic = ref('')
const notes = ref('')

watch(
  () => props.open,
  (open) => {
    if (!open) return
    topic.value = ''
    notes.value = ''
  },
)

function confirmBooking(): void {
  emit('confirm', { topic: topic.value, notes: notes.value })
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Confirm your lesson</DialogTitle>
        <DialogDescription>
          {{ selectedSlot?.label }} · {{ selectedDateLabel }}
        </DialogDescription>
      </DialogHeader>

      <form class="space-y-4" @submit.prevent="confirmBooking">
        <div class="space-y-2">
          <Label for="booking-topic">
            Topic <span class="text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="booking-topic"
            v-model="topic"
            autocomplete="off"
            placeholder="What would you like to study?"
            :disabled="saving"
          />
        </div>

        <div class="space-y-2">
          <Label for="booking-notes">
            Notes <span class="text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="booking-notes"
            v-model="notes"
            placeholder="Share anything the teacher should know."
            :disabled="saving"
          />
        </div>

        <p v-if="error" role="alert" class="text-sm text-destructive">{{ error }}</p>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            class="transition-smooth"
            :disabled="saving"
            @click="emit('update:open', false)"
          >
            Back
          </Button>
          <Button
            type="submit"
            class="transition-smooth"
            :disabled="saving || !selectedSlot"
          >
            {{ saving ? 'Booking…' : 'Confirm booking' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
