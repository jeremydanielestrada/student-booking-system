CREATE POLICY "students delete own cancelled appointments"
ON public.appointments
FOR DELETE
TO authenticated
USING (
  student_id = auth.uid()
  AND status = 'cancelled'
);
