<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AvailabilityRuleForm from '@/components/admin/AvailabilityRuleForm.vue'
import AvailabilityRuleList from '@/components/admin/AvailabilityRuleList.vue'
import { useAvailabilityStore, type AvailabilityRule, type AvailabilityRuleInput } from '@/stores/availability'

const availabilityStore = useAvailabilityStore()
const editingRule = ref<AvailabilityRule | null>(null)

onMounted(() => {
  void availabilityStore.fetchRules(true)
})

async function saveRule(input: AvailabilityRuleInput): Promise<void> {
  const saved = editingRule.value
    ? await availabilityStore.updateRule(editingRule.value.id, input)
    : await availabilityStore.addRule(input)
  if (saved) editingRule.value = null
}

async function toggleRule(rule: AvailabilityRule): Promise<void> {
  await availabilityStore.updateRule(rule.id, { is_active: !rule.is_active })
}
</script>

<template>
  <div class="space-y-6">
    <header>
      <p class="text-sm font-medium text-primary">Teacher administration</p>
      <h1 class="mt-2 text-3xl font-semibold tracking-tight">Weekly availability</h1>
      <p class="mt-3 leading-6 text-muted-foreground">
        Set the recurring hours students can book.
      </p>
    </header>

    <p v-if="availabilityStore.rulesError" role="alert" class="text-sm text-destructive">
      {{ availabilityStore.rulesError }}
    </p>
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
      @edit="editingRule = $event"
      @toggle="toggleRule"
      @delete="availabilityStore.deleteRule"
    />
  </div>
</template>
