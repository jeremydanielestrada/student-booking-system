<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import StudentAppointmentHistory from '@/components/admin/StudentAppointmentHistory.vue'
import StudentNotesEditor from '@/components/admin/StudentNotesEditor.vue'
import StudentProfileSummary from '@/components/admin/StudentProfileSummary.vue'
import { useProfileStore } from '@/stores/profile'
import { useStudentsStore } from '@/stores/students'

const props = defineProps<{
  studentId: string
}>()

const studentsStore = useStudentsStore()
const profileStore = useProfileStore()
const notesDraft = ref('')
const timezone = computed(
  () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
)

watch(
  () => studentsStore.studentNotes,
  (notes) => {
    notesDraft.value = notes
  },
)

watch(
  () => props.studentId,
  (studentId) => {
    if (studentId) void studentsStore.fetchStudentDetails(studentId)
  },
  { immediate: true },
)

async function saveNotes(): Promise<void> {
  if (await studentsStore.saveStudentNotes(props.studentId, notesDraft.value)) {
    toast.success('Student notes saved.')
  } else {
    toast.error(studentsStore.notesError || 'Unable to save student notes.')
  }
}
</script>

<template>
  <div class="space-y-6">
    <RouterLink
      :to="{ name: 'teacher-students' }"
      class="inline-flex rounded-sm text-sm font-medium text-foreground underline-offset-4 transition-smooth hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      Back to students
    </RouterLink>

    <p v-if="studentsStore.detailError" role="alert" class="text-sm text-destructive">
      {{ studentsStore.detailError }}
    </p>
    <Button
      v-if="studentsStore.detailError"
      type="button"
      variant="outline"
      class="transition-smooth"
      :disabled="studentsStore.detailLoading"
      @click="studentsStore.fetchStudentDetails(studentId)"
    >
      Retry
    </Button>

    <div v-if="studentsStore.detailLoading" role="status" aria-label="Loading student details" class="space-y-4">
      <Skeleton class="h-36 w-full" />
      <Skeleton class="h-48 w-full" />
      <Skeleton class="h-32 w-full" />
    </div>
    <p
      v-else-if="!studentsStore.selectedStudent"
      class="rounded-lg border border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground"
    >
      Student details are unavailable.
    </p>
    <template v-else>
      <StudentProfileSummary
        :student="studentsStore.selectedStudent"
        :booking-count="studentsStore.appointments.length"
      />
      <StudentNotesEditor
        v-model="notesDraft"
        :saving="studentsStore.notesSaving"
        :error="studentsStore.notesError"
        @save="saveNotes"
      />
      <StudentAppointmentHistory
        :appointments="studentsStore.appointments"
        :timezone="timezone"
        :error="studentsStore.detailError"
      />
    </template>
  </div>
</template>
