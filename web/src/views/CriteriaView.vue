<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchCriteria, type Criterion } from '../lib/api'

const criteria = ref<Criterion[]>([])
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    criteria.value = await fetchCriteria()
  } catch {
    error.value = 'Não foi possível carregar os critérios.'
  }
})
</script>

<template>
  <section class="space-y-4">
    <p class="text-sm text-ink-600">
      Para cada critério, o agente atribui uma nota de 0 a 5. Quanto maior a nota, menor o risco de
      greenwashing.
    </p>
    <p v-if="error" class="text-sm text-risk-high">{{ error }}</p>
    <ol class="space-y-3">
      <li
        v-for="(c, i) in criteria"
        :key="c.id"
        class="rounded-xl border border-line bg-white p-6 shadow-sm"
      >
        <p class="font-semibold text-brand-900">{{ i + 1 }}. {{ c.name }}</p>
        <p class="mt-1 text-sm text-ink-600">{{ c.description }}</p>
      </li>
    </ol>
  </section>
</template>
