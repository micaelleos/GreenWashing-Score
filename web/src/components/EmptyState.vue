<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="rounded-xl border border-dashed border-line bg-white p-12 text-center">
    <p class="text-lg font-semibold text-ink-900">{{ title }}</p>
    <p v-if="description" class="mx-auto mt-2 max-w-md text-sm text-ink-600">{{ description }}</p>
    <div class="mt-6"><slot /></div>
  </div>
</template>
