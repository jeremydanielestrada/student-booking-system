<script setup lang="ts">
import { ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import AppointmentStatusBadge from '@/components/appointments/AppointmentStatusBadge.vue'
import type { TeacherAppointment, TeacherAppointmentUpdate } from '@/stores/appointments'

const props = defineProps<{
  appointment: TeacherAppointment
  timezone: string
  saving: boolean
}>()

const emit = defineEmits<{
  update: [updates: TeacherAppointmentUpdate]
  delete: [appointmentId: string]
}>()

const meetingUrl = ref('')
const teacherNotes = ref('')
const validationError = ref<string | null>(null)

watch(
  () => props.appointment,
  (appointment) => {
    meetingUrl.value = appointment.meeting_url ?? ''
    teacherNotes.value = appointment.teacher_notes ?? ''
  },
  { immediate: true },
)

function formatRange(startAt: string, endAt: string): string {
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: props.timezone,
  })
  const endTimeFormatter = new Intl.DateTimeFormat(undefined, {
    timeStyle: 'short',
    timeZone: props.timezone,
  })
  return `${dateFormatter.format(new Date(startAt))} – ${endTimeFormatter.format(new Date(endAt))}`
}

function update(status?: TeacherAppointmentUpdate['status']): void {
  validationError.value = null
  const normalizedUrl = meetingUrl.value.trim()
  if (normalizedUrl) {
    try {
      const parsedUrl = new URL(normalizedUrl)
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        validationError.value = 'Use a valid HTTP or HTTPS meeting link.'
        return
      }
    } catch (caughtError: unknown) {
      validationError.value =
        caughtError instanceof Error
          ? 'Enter a valid meeting URL.'
          : 'Unable to validate the meeting URL.'
      return
    }
  }

  emit('update', {
    status,
    meeting_url: normalizedUrl || null,
    teacher_notes: teacherNotes.value.trim() || null,
  })
}
</script>

<template>
  <Card class="border-border/70 bg-card shadow-sm">
    <CardHeader class="flex flex-row items-start justify-between gap-4 space-y-0">
      <div class="min-w-0 space-y-1">
        <CardTitle class="text-base">
          {{ appointment.student?.full_name || appointment.student?.email || 'Student' }}
        </CardTitle>
        <p class="break-all text-sm text-muted-foreground">{{ appointment.student?.email }}</p>
        <p class="pt-1 text-sm font-medium text-foreground">{{ appointment.topic || 'Lesson' }}</p>
        <p class="text-sm text-muted-foreground">
          {{ formatRange(appointment.start_at, appointment.end_at) }}
        </p>
      </div>
      <AppointmentStatusBadge :status="appointment.status" />
    </CardHeader>
    <CardContent class="space-y-5">
      <p v-if="appointment.student_notes" class="text-sm leading-6 text-muted-foreground">
        Student notes: {{ appointment.student_notes }}
      </p>
      <a
        v-if="appointment.status === 'confirmed' && appointment.meeting_url"
        :href="appointment.meeting_url"
        target="_blank"
        rel="noopener noreferrer"
        class="text-sm font-medium text-foreground underline-offset-4 transition-smooth hover:underline"
      >
        Open meeting link
      </a>

      <form class="grid gap-4 md:grid-cols-2" @submit.prevent="update()">
        <div class="space-y-2">
          <Label :for="`meeting-url-${appointment.id}`">Meeting URL</Label>
          <Input
            :id="`meeting-url-${appointment.id}`"
            v-model="meetingUrl"
            type="url"
            placeholder="https://…"
            :disabled="saving"
          />
        </div>
        <div class="space-y-2 md:row-span-2">
          <Label :for="`teacher-notes-${appointment.id}`">Teacher notes</Label>
          <Textarea
            :id="`teacher-notes-${appointment.id}`"
            v-model="teacherNotes"
            placeholder="Private notes for this appointment"
            :disabled="saving"
          />
        </div>
        <div class="flex flex-wrap items-end gap-2">
          <Button type="submit" variant="outline" class="transition-smooth" :disabled="saving">
            Save details
          </Button>
          <Button
            v-if="appointment.status === 'pending'"
            type="button"
            class="transition-smooth"
            :disabled="saving"
            @click="update('confirmed')"
          >
            Confirm
          </Button>
          <Button
            v-if="appointment.status === 'pending' || appointment.status === 'confirmed'"
            type="button"
            variant="destructive"
            class="transition-smooth"
            :disabled="saving"
            @click="update('cancelled')"
          >
            Cancel
          </Button>
          <Button
            v-if="appointment.status === 'confirmed'"
            type="button"
            variant="secondary"
            class="transition-smooth"
            :disabled="saving"
            @click="update('completed')"
          >
            Complete
          </Button>
          <Button
            v-if="appointment.status === 'cancelled' || appointment.status === 'completed'"
            type="button"
            variant="destructive"
            class="transition-smooth"
            :disabled="saving"
            @click="emit('delete', appointment.id)"
          >
            Delete
          </Button>
        </div>
        <p v-if="validationError" role="alert" class="text-sm text-destructive md:col-span-2">
          {{ validationError }}
        </p>
      </form>
    </CardContent>
  </Card>
</template>
