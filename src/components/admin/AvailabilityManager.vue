<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import AvailabilityRuleForm from '@/components/admin/AvailabilityRuleForm.vue'
import AvailabilityRuleList from '@/components/admin/AvailabilityRuleList.vue'
import {
  useAvailabilityStore,
  type AvailabilityRule,
  type AvailabilityRuleInput,
} from '@/stores/availability'

const availabilityStore = useAvailabilityStore()
const editingRule = ref<AvailabilityRule | null>(null)
const loadFailed = ref(false)

async function loadRules(): Promise<void> {
  loadFailed.value = !(await availabilityStore.fetchRules(true))
  if (loadFailed.value) {
    toast.error(availabilityStore.rulesError || 'Unable to load availability.')
  }
}

onMounted(() => {
  void loadRules()
})

async function saveRule(input: AvailabilityRuleInput): Promise<void> {
  const saved = editingRule.value
    ? await availabilityStore.updateRule(editingRule.value.id, input)
    : await availabilityStore.addRule(input)
  if (saved) {
    editingRule.value = null
    toast.success('Availability saved.')
  } else {
    toast.error(availabilityStore.rulesError || 'Unable to save availability.')
  }
}

async function toggleRule(rule: AvailabilityRule): Promise<void> {
  if (await availabilityStore.updateRule(rule.id, { is_active: !rule.is_active })) {
    toast.success(rule.is_active ? 'Availability disabled.' : 'Availability enabled.')
  } else {
    toast.error(availabilityStore.rulesError || 'Unable to update availability.')
  }
}

async function deleteRule(ruleId: string): Promise<void> {
  if (await availabilityStore.deleteRule(ruleId)) {
    toast.success('Availability deleted.')
  } else {
    toast.error(availabilityStore.rulesError || 'Unable to delete availability.')
  }
}
</script>

<template>
  <div class="space-y-6">
    <header>
      <p class="text-sm font-medium text-primary">Teacher administration</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight">Weekly availability</h1>
      <p class="mt-3 leading-6 text-muted-foreground">Set the recurring hours students can book.</p>
    </header>

    <p v-if="availabilityStore.rulesError" role="alert" class="text-sm text-destructive">
      {{ availabilityStore.rulesError }}
    </p>
    <Button
      v-if="availabilityStore.rulesError"
      type="button"
      variant="outline"
      class="transition-smooth"
      :disabled="availabilityStore.rulesLoading"
      @click="loadRules"
    >
      Retry
    </Button>
    <p v-if="availabilityStore.rulesLoading" role="status" class="text-sm text-muted-foreground">
      Loading weekly rules…
    </p>

    <AvailabilityRuleForm
      :rule="editingRule"
      :saving="availabilityStore.saving"
      @submit="saveRule"
      @cancel="editingRule = null"
    />
    <AvailabilityRuleList
      :rules="availabilityStore.rules"
      :saving="availabilityStore.saving"
      :loading="availabilityStore.rulesLoading"
      :load-failed="loadFailed"
      @edit="editingRule = $event"
      @toggle="toggleRule"
      @delete="deleteRule"
    />
  </div>
</template>
