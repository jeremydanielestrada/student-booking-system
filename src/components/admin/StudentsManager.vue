<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useStudentsStore } from '@/stores/students'

const PAGE_SIZE = 10
const studentsStore = useStudentsStore()
const search = ref('')
const currentPage = ref(1)

const filteredStudents = computed(() => {
  const query = search.value.trim().toLocaleLowerCase()
  if (!query) return studentsStore.students

  return studentsStore.students.filter((student) =>
    [student.full_name, student.email].some((value) => value?.toLocaleLowerCase().includes(query)),
  )
})
const pageCount = computed(() => Math.max(1, Math.ceil(filteredStudents.value.length / PAGE_SIZE)))
const paginatedStudents = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredStudents.value.slice(start, start + PAGE_SIZE)
})
const firstVisibleStudent = computed(() =>
  filteredStudents.value.length === 0 ? 0 : (currentPage.value - 1) * PAGE_SIZE + 1,
)
const lastVisibleStudent = computed(() =>
  Math.min(currentPage.value * PAGE_SIZE, filteredStudents.value.length),
)

watch(search, () => {
  currentPage.value = 1
})

watch(pageCount, (count) => {
  if (currentPage.value > count) currentPage.value = count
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
      <Skeleton v-for="row in 5" :key="row" class="mb-2 h-12 w-full last:mb-0" />
    </div>
    <p
      v-else-if="!studentsStore.listError && studentsStore.students.length === 0"
      class="py-8 text-center text-sm text-muted-foreground"
    >
      No students have registered yet.
    </p>
    <p
      v-else-if="!studentsStore.listError && filteredStudents.length === 0"
      class="py-8 text-center text-sm text-muted-foreground"
    >
      No students match your search.
    </p>
    <div v-else-if="!studentsStore.listError" class="space-y-3">
      <div class="overflow-x-auto rounded-lg border border-border bg-card">
        <table class="w-full min-w-[42rem] text-left text-sm">
          <caption class="sr-only">
            Registered students and their booking counts
          </caption>
          <thead
            class="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground"
          >
            <tr>
              <th scope="col" class="px-4 py-3 font-medium">Student</th>
              <th scope="col" class="px-4 py-3 font-medium">Email</th>
              <th scope="col" class="px-4 py-3 font-medium">Joined</th>
              <th scope="col" class="px-4 py-3 text-right font-medium">Bookings</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr
              v-for="student in paginatedStudents"
              :key="student.id"
              class="transition-smooth hover:bg-accent/50"
            >
              <th scope="row" class="px-4 py-3 font-medium text-foreground">
                <RouterLink
                  :to="{ name: 'teacher-student-detail', params: { studentId: student.id } }"
                  class="rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {{ student.full_name || 'Unnamed student' }}
                </RouterLink>
              </th>
              <td class="px-4 py-3 text-muted-foreground">
                {{ student.email || 'No email address' }}
              </td>
              <td class="px-4 py-3 text-muted-foreground">
                {{ formatJoinDate(student.created_at) }}
              </td>
              <td class="px-4 py-3 text-right text-muted-foreground">
                {{ student.bookingCount }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-sm text-muted-foreground">
          Showing {{ firstVisibleStudent }}–{{ lastVisibleStudent }} of
          {{ filteredStudents.length }} students
        </p>
        <div class="flex items-center justify-between gap-3 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="transition-smooth"
            :disabled="currentPage === 1"
            @click="currentPage -= 1"
          >
            Previous
          </Button>
          <span class="text-sm text-muted-foreground" aria-live="polite">
            Page {{ currentPage }} of {{ pageCount }}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="transition-smooth"
            :disabled="currentPage === pageCount"
            @click="currentPage += 1"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
