/**
 * [파일 불러오기] 편집기의 칸 좌표 계산.
 * 칸 좌표는 A4 상자 기준 % (0~100) 이고, PDF 위에 절대 위치로 놓습니다.
 * DOM 과 무관한 순수 함수라 테스트에서 직접 확인합니다.
 */

export const FILE_BOX_MIN = { width: 8, height: 3 }
export const FILE_DEFAULT_BOX = { width: 24, height: 5 }

export function clampPercent(value, min = 0, max = 100) {
  const number = Number.parseFloat(value)
  if (!Number.isFinite(number)) return min
  return Math.min(max, Math.max(min, number))
}

export function clamp(value, min, max) {
  return clampPercent(value, min, max)
}

/** 마우스 좌표를 상자 기준 % 좌표로 바꿉니다. 0~100 밖은 잘라냅니다. */
export function percentFromPoint(rect, point) {
  const width = rect?.width || 0
  const height = rect?.height || 0
  if (!width || !height) return { x: 0, y: 0 }
  return {
    x: clampPercent(((point.clientX - rect.left) / width) * 100),
    y: clampPercent(((point.clientY - rect.top) / height) * 100),
  }
}

/** 칸 좌표를 0~100 안으로, 최소 크기 이상으로 정리합니다. */
export function normalizeBox(box = {}) {
  const width = Math.max(FILE_BOX_MIN.width, clampPercent(box.width ?? FILE_DEFAULT_BOX.width, 0, 100))
  const height = Math.max(FILE_BOX_MIN.height, clampPercent(box.height ?? FILE_DEFAULT_BOX.height, 0, 100))
  const x = clampPercent(box.x ?? 0, 0, Math.max(0, 100 - width))
  const y = clampPercent(box.y ?? 0, 0, Math.max(0, 100 - height))
  return { x, y, width, height }
}

/** 클릭한 자리에 새 칸을 만듭니다(칸이 페이지 밖으로 나가지 않게 보정). */
export function createFileBox({ id, type, attrs = {}, point = { x: 0, y: 0 }, size = FILE_DEFAULT_BOX } = {}) {
  return { id, type, attrs, ...normalizeBox({ x: point.x, y: point.y, ...size }) }
}

/** 칸을 끌어 옮긴 결과 */
export function moveBox(box, { dx = 0, dy = 0 } = {}) {
  return normalizeBox({ ...box, x: clampPercent(box.x + dx), y: clampPercent(box.y + dy) })
}

/** 모서리 손잡이로 크기를 바꾼 결과 */
export function resizeBox(box, { dw = 0, dh = 0 } = {}) {
  return normalizeBox({ ...box, width: clampPercent(box.width + dw, 0, 100), height: clampPercent(box.height + dh, 0, 100) })
}

/** 저장할 때 파일 메타만 남깁니다(Blob 은 IndexedDB). */
export function fileMeta(file) {
  if (!file) return null
  return { name: file.name || 'file.pdf', size: file.size || 0, type: file.type || 'application/pdf' }
}
