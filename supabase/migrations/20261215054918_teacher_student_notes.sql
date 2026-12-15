CREATE TABLE public.teacher_student_notes (
  teacher_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  notes text NOT NULL DEFAULT '',
  PRIMARY KEY (teacher_id, student_id)
);

ALTER TABLE public.teacher_student_notes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.teacher_student_notes TO authenticated;

CREATE POLICY "teachers manage their student notes"
ON public.teacher_student_notes
FOR ALL
TO authenticated
USING (teacher_id = auth.uid() AND public.is_teacher())
WITH CHECK (teacher_id = auth.uid() AND public.is_teacher());
