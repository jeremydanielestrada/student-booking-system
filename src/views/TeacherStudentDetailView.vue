<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import StudentDetailsManager from '@/components/admin/StudentDetailsManager.vue'

const route = useRoute()
const studentId = computed(() =>
  typeof route.params.studentId === 'string' ? route.params.studentId : '',
)
</script>

<template>
  <StudentDetailsManager :student-id="studentId" />
</template>
