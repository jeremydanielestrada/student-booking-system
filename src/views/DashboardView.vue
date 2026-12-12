<script setup lang="ts">
import DashboardAppointmentList from '@/components/dashboard/DashboardAppointmentList.vue'
import DashboardSummary from '@/components/dashboard/DashboardSummary.vue'
import ProfileSettings from '@/components/profile/ProfileSettings.vue'
</script>

<template>
  <div class="space-y-10">
    <DashboardSummary />
    <DashboardAppointmentList />
    <ProfileSettings />
  </div>
</template>
