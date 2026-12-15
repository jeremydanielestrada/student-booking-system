<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useStudentsStore } from '@/stores/students'

const studentsStore = useStudentsStore()
const search = ref('')

const filteredStudents = computed(() => {
  const query = search.value.trim().toLocaleLowerCase()
  if (!query) return studentsStore.students

  return studentsStore.students.filter((student) =>
    [student.full_name, student.email].some((value) => value?.toLocaleLowerCase().includes(query)),
  )
})

function formatJoinDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value))
}

onMounted(() => {
  void studentsStore.fetchStudents()
})
</script>

<template>
  <div class="space-y-6">
    <header>
      <p class="text-sm font-medium text-primary">Teacher administration</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight">Students</h1>
      <p class="mt-3 leading-6 text-muted-foreground">
        Search registered students and review their booking history.
      </p>
    </header>

    <div class="space-y-2">
      <Label for="student-search">Search students</Label>
      <Input
        id="student-search"
        v-model="search"
        type="search"
        placeholder="Search by name or email"
        autocomplete="off"
      />
    </div>

    <p v-if="studentsStore.listError" role="alert" class="text-sm text-destructive">
      {{ studentsStore.listError }}
    </p>
    <Button
      v-if="studentsStore.listError"
      type="button"
      variant="outline"
      class="transition-smooth"
      :disabled="studentsStore.listLoading"
      @click="studentsStore.fetchStudents"
    >
      Retry
    </Button>

    <div v-if="studentsStore.listLoading" role="status" aria-label="Loading students">
      <Skeleton class="h-24 w-full" />
      <Skeleton class="mt-3 h-24 w-full" />
    </div>
    <p v-else-if="!studentsStore.listError && studentsStore.students.length === 0" class="py-8 text-center text-sm text-muted-foreground">
      No students have registered yet.
    </p>
    <p v-else-if="!studentsStore.listError && filteredStudents.length === 0" class="py-8 text-center text-sm text-muted-foreground">
      No students match your search.
    </p>
    <div v-else-if="!studentsStore.listError" class="space-y-3">
      <p class="text-sm text-muted-foreground">
        {{ filteredStudents.length }} {{ filteredStudents.length === 1 ? 'student' : 'students' }}
      </p>
      <Card
        v-for="student in filteredStudents"
        :key="student.id"
        class="border-border/70 bg-card shadow-sm transition-smooth hover:border-primary/40"
      >
        <CardContent class="py-4">
          <RouterLink
            :to="{ name: 'teacher-student-detail', params: { studentId: student.id } }"
            class="block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div class="min-w-0">
                <p class="truncate font-medium text-foreground">
                  {{ student.full_name || 'Unnamed student' }}
                </p>
                <p class="truncate text-sm text-muted-foreground">
                  {{ student.email || 'No email address' }}
                </p>
              </div>
              <div class="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                <p>Joined {{ formatJoinDate(student.created_at) }}</p>
                <p>{{ student.bookingCount }} {{ student.bookingCount === 1 ? 'booking' : 'bookings' }}</p>
              </div>
            </div>
          </RouterLink>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
