import { createRouter, createWebHistory } from 'vue-router'

export const navItems = [
  { path: '/', name: 'reports', label: 'Relatórios', view: () => import('./views/ReportsView.vue') },
  { path: '/analise', name: 'analysis', label: 'Análise', view: () => import('./views/AnalysisView.vue') },
  { path: '/dashboard', name: 'dashboard', label: 'Dashboard', view: () => import('./views/DashboardView.vue') },
  { path: '/chat', name: 'chat', label: 'Assistente ESG', view: () => import('./views/ChatView.vue') },
] as const

export const resourceItems = [
  { path: '/criterios', name: 'criteria', label: 'Critérios de Análise', view: () => import('./views/CriteriaView.vue') },
  { path: '/gri', name: 'gri', label: 'Padrão GRI', view: () => import('./views/GriView.vue') },
  { path: '/sobre', name: 'about', label: 'Sobre', view: () => import('./views/AboutView.vue') },
] as const

export const router = createRouter({
  history: createWebHistory(),
  routes: [...navItems, ...resourceItems].map(({ path, name, label, view }) => ({
    path,
    name,
    component: view,
    meta: { title: label },
  })),
})

router.afterEach((to) => {
  document.title = `${String(to.meta.title ?? '')} · GRI Score`
})
