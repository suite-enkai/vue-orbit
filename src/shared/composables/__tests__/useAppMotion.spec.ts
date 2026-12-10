import { describe, expect, it, vi } from 'vite-plus/test'
import { useAppMotion } from '../useAppMotion'

const preference = await vi.hoisted(async () => {
  const { ref } = await import('vue')
  return ref(false)
})
vi.mock('motion-v', () => ({ useReducedMotion: () => preference }))

describe('useAppMotion', () => {
  it('oferece movimentos breves e reage à preferência por movimento reduzido', () => {
    preference.value = false
    const { entrance, interaction } = useAppMotion()
    expect(entrance.value.initial).toEqual({ opacity: 0, y: 8 })
    expect(entrance.value.transition).toMatchObject({ duration: 0.24 })
    expect(interaction.value.whileHover).toEqual({ y: -3 })
    preference.value = true
    expect(entrance.value.initial).toBe(false)
    expect(entrance.value.animate).toEqual({ opacity: 1, y: 0 })
    expect(entrance.value.transition).toMatchObject({ duration: 0 })
    expect(interaction.value.whileHover).toBeUndefined()
    expect(interaction.value.whilePress).toBeUndefined()
    expect(interaction.value.transition).toMatchObject({ duration: 0 })
    preference.value = false
    expect(interaction.value.whilePress).toEqual({ scale: 0.99 })
  })
})
