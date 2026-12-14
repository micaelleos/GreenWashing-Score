<script setup lang="ts">
import { navItems, resourceItems } from '../router'

const sections = [
  { title: 'Menu', items: navItems },
  { title: 'Recursos', items: resourceItems },
]
</script>

<template>
  <div class="flex min-h-screen">
    <aside class="hidden w-64 shrink-0 flex-col border-r border-line bg-white md:flex">
      <div class="flex h-16 items-center px-6">
        <img src="/logo.png" alt="GRI Score" class="h-9 w-auto" />
      </div>
      <nav class="flex-1 space-y-6 px-3 py-4" aria-label="Navegação principal">
        <div v-for="section in sections" :key="section.title">
          <p class="px-3 pb-2 text-xs font-medium uppercase tracking-wide text-ink-600">
            {{ section.title }}
          </p>
          <ul class="space-y-1">
            <li v-for="item in section.items" :key="item.path">
              <RouterLink
                :to="item.path"
                class="block rounded-lg px-3 py-2 text-sm text-ink-900 transition-colors hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                active-class="bg-brand-100 font-medium text-brand-900"
              >
                {{ item.label }}
              </RouterLink>
            </li>
          </ul>
        </div>
      </nav>
    </aside>
    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-16 items-center justify-between border-b border-line bg-white px-6">
        <h1 class="text-base font-semibold text-brand-900">{{ $route.meta.title }}</h1>
      </header>
      <main class="mx-auto w-full max-w-[1200px] flex-1 p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
