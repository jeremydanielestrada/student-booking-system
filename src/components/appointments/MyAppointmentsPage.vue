<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AppointmentList from '@/components/appointments/AppointmentList.vue'
import { useAppointmentStore } from '@/stores/appointments'
import { useProfileStore } from '@/stores/profile'

const appointmentStore = useAppointmentStore()
const profileStore = useProfileStore()
const cancellingId = ref<string | null>(null)
const timezone = computed(
  () => profileStore.profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
)

async function cancelAppointment(appointmentId: string): Promise<void> {
  cancellingId.value = appointmentId
  try {
    await appointmentStore.cancel(appointmentId)
  } finally {
    cancellingId.value = null
  }
}

onMounted(() => {
  if (!profileStore.profile) void profileStore.fetchMine()
  void appointmentStore.fetchMine()
})
</script>

<template>
  <div class="space-y-8">
    <header>
      <p class="text-sm font-medium text-primary">Your schedule</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight">My appointments</h1>
      <p class="mt-3 leading-6 text-muted-foreground">
        Review your upcoming and past lessons. Times are shown in {{ timezone }}.
      </p>
    </header>

    <p v-if="appointmentStore.error" role="alert" class="text-sm text-destructive">
      {{ appointmentStore.error }}
    </p>

    <AppointmentList
      title="Upcoming"
      description="Your future appointments and their status."
      :appointments="appointmentStore.upcoming"
      :timezone="timezone"
      :loading="appointmentStore.loading"
      :error="appointmentStore.error"
      empty-message="No upcoming appointments. Book a lesson to see it listed here."
      :show-calendar-icon="true"
      :allow-cancellation="true"
      :saving="appointmentStore.saving"
      :cancelling-id="cancellingId"
      @cancel="cancelAppointment"
    />

    <AppointmentList
      title="Past"
      description="Your completed and previous appointments."
      :appointments="appointmentStore.past"
      :timezone="timezone"
      :loading="appointmentStore.loading"
      :error="appointmentStore.error"
      empty-message="No past appointments yet."
      :show-calendar-icon="false"
      :allow-cancellation="false"
      :saving="appointmentStore.saving"
      :cancelling-id="cancellingId"
    />
  </div>
</template>
