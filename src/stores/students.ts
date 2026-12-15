import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Tables } from '@/types/database'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/lib/supabase'

type Profile = Tables<'profiles'>

export type StudentProfile = Pick<
  Profile,
  'id' | 'full_name' | 'email' | 'avatar_url' | 'timezone' | 'created_at'
>

export type Student = StudentProfile & {
  bookingCount: number
}

export type StudentAppointment = Pick<
  Tables<'appointments'>,
  'id' | 'start_at' | 'end_at' | 'status' | 'topic' | 'student_notes'
>

export const useStudentsStore = defineStore('students', () => {
  const students = ref<Student[]>([])
  const selectedStudent = ref<StudentProfile | null>(null)
  const appointments = ref<StudentAppointment[]>([])
  const studentNotes = ref('')
  const listLoading = ref(false)
  const detailLoading = ref(false)
  const notesSaving = ref(false)
  const listError = ref<string | null>(null)
  const detailError = ref<string | null>(null)
  const notesError = ref<string | null>(null)
  let detailRequest = 0

  async function fetchStudents(): Promise<boolean> {
    students.value = []
    listError.value = null
    listLoading.value = true

    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email, avatar_url, timezone, created_at')
        .eq('role', 'student')
        .order('created_at', { ascending: false })

      if (profilesError) {
        listError.value = profilesError.message
        return false
      }

      if (profiles.length === 0) return true

      const { data: bookings, error: bookingsError } = await supabase
        .from('appointments')
        .select('student_id')
        .in(
          'student_id',
          profiles.map((profile) => profile.id),
        )

      if (bookingsError) {
        listError.value = bookingsError.message
        return false
      }

      const bookingCounts = new Map<string, number>()
      for (const booking of bookings) {
        bookingCounts.set(booking.student_id, (bookingCounts.get(booking.student_id) ?? 0) + 1)
      }

      students.value = profiles.map((profile) => ({
        ...profile,
        bookingCount: bookingCounts.get(profile.id) ?? 0,
      }))
      return true
    } catch (caughtError: unknown) {
      listError.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to load students.'
      return false
    } finally {
      listLoading.value = false
    }
  }

  async function fetchStudentDetails(studentId: string): Promise<void> {
    const requestId = ++detailRequest
    selectedStudent.value = null
    appointments.value = []
    studentNotes.value = ''
    detailError.value = null
    notesError.value = null
    detailLoading.value = true

    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, email, avatar_url, timezone, created_at')
        .eq('id', studentId)
        .eq('role', 'student')
        .maybeSingle()

      if (requestId !== detailRequest) return
      if (profileError) {
        detailError.value = profileError.message
        return
      }
      if (!profile) {
        detailError.value = 'This student could not be found.'
        return
      }

      selectedStudent.value = profile
      const teacherId = useAuthStore().session?.user.id
      if (!teacherId) {
        notesError.value = 'Sign in as a teacher to load student notes.'
        detailError.value = 'Sign in to load this student’s appointment history.'
        return
      }

      const [appointmentsResult, notesResult] = await Promise.all([
        supabase
          .from('appointments')
          .select('id, start_at, end_at, status, topic, student_notes')
          .eq('student_id', studentId)
          .order('start_at', { ascending: false }),
        supabase
          .from('teacher_student_notes')
          .select('notes')
          .eq('teacher_id', teacherId)
          .eq('student_id', studentId)
          .maybeSingle(),
      ])

      if (requestId !== detailRequest) return
      if (appointmentsResult.error) {
        detailError.value = appointmentsResult.error.message
      } else {
        appointments.value = appointmentsResult.data
      }

      if (notesResult.error) {
        notesError.value = notesResult.error.message
      } else {
        studentNotes.value = notesResult.data?.notes ?? ''
      }
    } catch (caughtError: unknown) {
      if (requestId === detailRequest) {
        detailError.value =
          caughtError instanceof Error
            ? caughtError.message
            : 'Unable to load this student’s details.'
      }
    } finally {
      if (requestId === detailRequest) {
        detailLoading.value = false
      }
    }
  }

  async function saveStudentNotes(studentId: string, notes: string): Promise<boolean> {
    const teacherId = useAuthStore().session?.user.id
    if (!teacherId) {
      notesError.value = 'Sign in as a teacher to save student notes.'
      return false
    }

    notesSaving.value = true
    notesError.value = null

    try {
      const normalizedNotes = notes.trim()
      const { error: saveError } = await supabase.from('teacher_student_notes').upsert(
        {
          teacher_id: teacherId,
          student_id: studentId,
          notes: normalizedNotes,
        },
        { onConflict: 'teacher_id,student_id' },
      )

      if (saveError) {
        notesError.value = saveError.message
        return false
      }

      studentNotes.value = normalizedNotes
      return true
    } catch (caughtError: unknown) {
      notesError.value =
        caughtError instanceof Error ? caughtError.message : 'Unable to save student notes.'
      return false
    } finally {
      notesSaving.value = false
    }
  }

  return {
    students,
    selectedStudent,
    appointments,
    studentNotes,
    listLoading,
    detailLoading,
    notesSaving,
    listError,
    detailError,
    notesError,
    fetchStudents,
    fetchStudentDetails,
    saveStudentNotes,
  }
})
