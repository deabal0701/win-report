import { describe, it, expect } from 'vitest'
import {
  FILE_BOX_MIN,
  clampPercent,
  createFileBox,
  fileMeta,
  moveBox,
  normalizeBox,
  percentFromPoint,
  resizeBox,
} from '../src/utils/fileLayout'

const RECT = { left: 100, top: 50, width: 400, height: 800 }

describe('파일 배치 좌표', () => {
  it('마우스 좌표를 상자 기준 % 로 바꾼다', () => {
    expect(percentFromPoint(RECT, { clientX: 100, clientY: 50 })).toEqual({ x: 0, y: 0 })
    expect(percentFromPoint(RECT, { clientX: 300, clientY: 450 })).toEqual({ x: 50, y: 50 })
    expect(percentFromPoint(RECT, { clientX: 500, clientY: 850 })).toEqual({ x: 100, y: 100 })
  })

  it('상자 밖 좌표는 0~100 으로 잘라 낸다', () => {
    expect(percentFromPoint(RECT, { clientX: -200, clientY: -200 })).toEqual({ x: 0, y: 0 })
    expect(percentFromPoint(RECT, { clientX: 9999, clientY: 9999 })).toEqual({ x: 100, y: 100 })
    expect(percentFromPoint({ left: 0, top: 0, width: 0, height: 0 }, { clientX: 10, clientY: 10 })).toEqual({
      x: 0,
      y: 0,
    })
  })

  it('칸 좌표를 최소 크기 · 경계 안으로 정리한다', () => {
    expect(normalizeBox({ x: -10, y: 120, width: 150, height: 1 })).toEqual({
      x: 0,
      y: 100 - FILE_BOX_MIN.height,
      width: 100,
      height: FILE_BOX_MIN.height,
    })
    expect(normalizeBox({ x: 90, y: 90, width: 30, height: 30 })).toEqual({ x: 70, y: 70, width: 30, height: 30 })
    expect(normalizeBox({})).toEqual({ x: 0, y: 0, width: 24, height: 5 })
    expect(clampPercent('55')).toBe(55)
    expect(clampPercent('이상한값', 3)).toBe(3)
  })

  it('클릭한 자리에 칸을 만들고 페이지 밖으로 나가지 않게 한다', () => {
    const box = createFileBox({ id: 'box_1', type: 'formText', attrs: { field: '텍스트1' }, point: { x: 95, y: 99 } })
    expect(box.id).toBe('box_1')
    expect(box.type).toBe('formText')
    expect(box.attrs.field).toBe('텍스트1')
    expect(box.x + box.width).toBeLessThanOrEqual(100)
    expect(box.y + box.height).toBeLessThanOrEqual(100)
  })

  it('끌어 옮기기와 크기 조절 결과도 경계 안이다', () => {
    const box = { x: 40, y: 40, width: 20, height: 5 }
    const moved = moveBox(box, { dx: 10, dy: -10 })
    expect(moved).toMatchObject({ x: 50, y: 30, width: 20, height: 5 })
    const clamped = moveBox(box, { dx: 1000, dy: 1000 })
    expect(clamped.x).toBe(80)
    expect(clamped.y).toBe(95)

    const resized = resizeBox(box, { dw: 5, dh: 2 })
    expect(resized).toMatchObject({ x: 40, y: 40, width: 25, height: 7 })
    const small = resizeBox(box, { dw: -100, dh: -100 })
    expect(small.width).toBe(FILE_BOX_MIN.width)
    expect(small.height).toBe(FILE_BOX_MIN.height)
  })

  it('저장할 파일 메타는 이름 · 크기 · 형식만 남긴다', () => {
    expect(fileMeta({ name: '계약서.pdf', size: 1024, type: 'application/pdf', extra: 'x' })).toEqual({
      name: '계약서.pdf',
      size: 1024,
      type: 'application/pdf',
    })
    expect(fileMeta(null)).toBeNull()
  })
})
