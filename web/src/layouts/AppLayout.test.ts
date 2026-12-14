import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { router } from '../router'
import AppLayout from './AppLayout.vue'

describe('AppLayout', () => {
  it('mostra todos os itens de navegação', async () => {
    router.push('/')
    await router.isReady()
    const wrapper = mount(AppLayout, { global: { plugins: [router] } })
    const text = wrapper.text()
    for (const label of ['Relatórios', 'Análise', 'Dashboard', 'Assistente ESG', 'Critérios de Análise', 'Padrão GRI', 'Sobre']) {
      expect(text).toContain(label)
    }
  })
})
