import { describe, expect, it } from 'vitest'
import { ModeController } from './modeSchedule'

describe('ModeController', () => {
  it('starts in scatter mode', () => {
    expect(new ModeController().mode).toBe('scatter')
  })

  it('switches to chase after the first scatter phase elapses', () => {
    const controller = new ModeController()
    controller.tick(7)
    expect(controller.mode).toBe('chase')
  })

  it('cycles through several scatter/chase phases in order', () => {
    const controller = new ModeController()
    controller.tick(7) // -> chase (20s)
    expect(controller.mode).toBe('chase')
    controller.tick(20) // -> scatter (7s)
    expect(controller.mode).toBe('scatter')
    controller.tick(7) // -> chase (20s)
    expect(controller.mode).toBe('chase')
  })

  it('holds the final chase phase forever', () => {
    const controller = new ModeController()
    for (let i = 0; i < 8; i++) controller.tick(30)
    expect(controller.mode).toBe('chase')
    controller.tick(1000)
    expect(controller.mode).toBe('chase')
  })
})
