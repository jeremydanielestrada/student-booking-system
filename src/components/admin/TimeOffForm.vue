<script setup lang="ts">
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const props = defineProps<{
  saving: boolean
  resetSignal: number
  timezone: string
  disabled: boolean
}>()

const emit = defineEmits<{
  submit: [range: { startLocal: string; endLocal: string; reason: string }]
}>()

const startLocal = ref('')
const endLocal = ref('')
const reason = ref('')
const validationError = ref<string | null>(null)

watch(
  () => props.resetSignal,
  () => {
    startLocal.value = ''
    endLocal.value = ''
    reason.value = ''
    validationError.value = null
  },
)

function submit(): void {
  validationError.value = null
  if (!startLocal.value || !endLocal.value || startLocal.value >= endLocal.value) {
    validationError.value = 'The end date and time must be later than the start.'
    return
  }

  emit('submit', {
    startLocal: startLocal.value,
    endLocal: endLocal.value,
    reason: reason.value,
  })
}
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader>
      <CardTitle>Block a date range</CardTitle>
    </CardHeader>
    <CardContent>
      <form class="grid gap-4 sm:grid-cols-2" @submit.prevent="submit">
        <div class="space-y-2">
          <Label for="time-off-start">Starts ({{ timezone }})</Label>
          <Input
            id="time-off-start"
            v-model="startLocal"
            type="datetime-local"
            required
            :disabled="saving || disabled"
          />
        </div>
        <div class="space-y-2">
          <Label for="time-off-end">Ends ({{ timezone }})</Label>
          <Input
            id="time-off-end"
            v-model="endLocal"
            type="datetime-local"
            required
            :disabled="saving || disabled"
          />
        </div>
        <div class="space-y-2 sm:col-span-2">
          <Label for="time-off-reason"
            >Reason <span class="text-muted-foreground">(optional)</span></Label
          >
          <Input
            id="time-off-reason"
            v-model="reason"
            autocomplete="off"
            placeholder="Unavailable"
            :disabled="saving || disabled"
          />
        </div>
        <p v-if="validationError" role="alert" class="text-sm text-destructive sm:col-span-2">
          {{ validationError }}
        </p>
        <div class="sm:col-span-2">
          <Button type="submit" class="transition-smooth" :disabled="saving || disabled">
            {{ saving ? 'Saving…' : 'Add blocked range' }}
          </Button>
        </div>
      </form>
    </CardContent>
  </Card>
</template>
