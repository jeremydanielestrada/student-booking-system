<script setup lang="ts">
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select'
import type { AvailabilityRule, AvailabilityRuleInput } from '@/stores/availability'

const props = defineProps<{
  rule?: AvailabilityRule | null
  saving: boolean
}>()

const emit = defineEmits<{
  submit: [rule: AvailabilityRuleInput]
  cancel: []
}>()

const dayOfWeek = ref('1')
const startTime = ref('09:00')
const endTime = ref('17:00')
const validationError = ref<string | null>(null)

watch(
  () => props.rule,
  (rule) => {
    dayOfWeek.value = String(rule?.day_of_week ?? 1)
    startTime.value = rule?.start_time.slice(0, 5) ?? '09:00'
    endTime.value = rule?.end_time.slice(0, 5) ?? '17:00'
    validationError.value = null
  },
  { immediate: true },
)

function submit(): void {
  validationError.value = null
  if (!startTime.value || !endTime.value || startTime.value >= endTime.value) {
    validationError.value = 'End time must be later than start time.'
    return
  }

  emit('submit', {
    day_of_week: Number(dayOfWeek.value),
    start_time: startTime.value,
    end_time: endTime.value,
  })
}
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader>
      <CardTitle>{{ rule ? 'Edit weekly rule' : 'Add weekly availability' }}</CardTitle>
    </CardHeader>
    <CardContent>
      <form class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" @submit.prevent="submit">
        <div class="space-y-2">
          <Label for="availability-day">Day</Label>
          <NativeSelect id="availability-day" v-model="dayOfWeek" :disabled="saving">
            <NativeSelectOption value="0">Sunday</NativeSelectOption>
            <NativeSelectOption value="1">Monday</NativeSelectOption>
            <NativeSelectOption value="2">Tuesday</NativeSelectOption>
            <NativeSelectOption value="3">Wednesday</NativeSelectOption>
            <NativeSelectOption value="4">Thursday</NativeSelectOption>
            <NativeSelectOption value="5">Friday</NativeSelectOption>
            <NativeSelectOption value="6">Saturday</NativeSelectOption>
          </NativeSelect>
        </div>
        <div class="space-y-2">
          <Label for="availability-start">Starts</Label>
          <Input
            id="availability-start"
            v-model="startTime"
            type="time"
            required
            :disabled="saving"
          />
        </div>
        <div class="space-y-2">
          <Label for="availability-end">Ends</Label>
          <Input
            id="availability-end"
            v-model="endTime"
            type="time"
            required
            :disabled="saving"
          />
        </div>
        <div class="flex items-end gap-2">
          <Button type="submit" class="transition-smooth" :disabled="saving">
            {{ saving ? 'Saving…' : rule ? 'Save changes' : 'Add rule' }}
          </Button>
          <Button
            v-if="rule"
            type="button"
            variant="outline"
            class="transition-smooth"
            :disabled="saving"
            @click="emit('cancel')"
          >
            Cancel
          </Button>
        </div>
        <p v-if="validationError" role="alert" class="text-sm text-destructive sm:col-span-2">
          {{ validationError }}
        </p>
      </form>
    </CardContent>
  </Card>
</template>
