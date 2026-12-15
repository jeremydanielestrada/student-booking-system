CREATE POLICY "teachers delete cancelled or completed appointments"
ON public.appointments
AS RESTRICTIVE
FOR DELETE
TO authenticated
USING (
  public.is_teacher()
  AND status IN ('cancelled', 'completed')
);
