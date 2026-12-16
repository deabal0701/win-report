/**
 * 도장(직인) 오버레이 · 배경 워터마크 레이어.
 *
 * 편집 모드 · 미리보기 · 인쇄(@media print) · 독립 실행형 HTML 이 모두
 * 같은 모양이 되도록, 레이어의 HTML 은 여기 한 곳에서만 만듭니다.
 * (앱은 v-html 로, 인쇄와 HTML 내려받기는 같은 문자열을 그대로 넣습니다.)
 *
 * 좌표계
 *   A4 한 장의 본문 상자 = 180mm × 267mm (210×297mm 에서 사방 15mm 여백을 뺀 값)
 *   · x, y  : 본문 상자 기준 백분율 (%) — 위·왼쪽 꼭짓점이 기준
 *   · size  : 도장 한 변의 길이 (mm)
 *   · rotation : 시계 방향 각도 (deg)
 *   이 값들은 종이 위에서 도장이 글자·표 테두리와 겹치는 위치를 그대로 나타냅니다.
 */

const MM_BOX = { width: 180, height: 267 }

export const STAMP_MIN_SIZE = 18
export const STAMP_MAX_SIZE = 80

let stampSeq = 0
function nextStampId() {
  stampSeq += 1
  return `stamp-${stampSeq}`
}

function clampNumber(value, min, max, fallback) {
  const number = typeof value === 'number' ? value : Number.parseFloat(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, number))
}

function round(value, digits = 2) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/* --------------------------------- 도장 SVG --------------------------------- */

export const SEAL_OPTIONS = [
  { value: 'corporate', label: '법인 원형직인 (주식회사 대한테크 · 대표이사)' },
  { value: 'square', label: '사각직인 ((주)대한테크 대표이사)' },
  { value: 'personal', label: '개인 인장 (김대한)' },
]

/** 원형 법인직인 — 바깥 큰 원 + 안쪽 가는 원, 위쪽 호를 따라 법인명, 가운데 대표이사 + 印 */
function corporateSealSvg(uid) {
  const arcId = `seal-arc-${uid}`.replace(/[^a-zA-Z0-9_-]/g, '')
  return `<svg class="doc-stamp__svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
<defs><path id="${arcId}" d="M 16 55 A 34 34 0 0 1 84 55"/></defs>
<circle cx="50" cy="50" r="47.4" fill="none" stroke="currentColor" stroke-width="3.1"/>
<circle cx="50" cy="50" r="42.4" fill="none" stroke="currentColor" stroke-width="0.9"/>
<text class="doc-stamp__arc" font-size="9.3"><textPath href="#${arcId}" startOffset="50%" text-anchor="middle">주식회사 대한테크</textPath></text>
<text x="50" y="60" font-size="10.6" text-anchor="middle" class="doc-stamp__glyph" letter-spacing="1.2">대표이사</text>
<rect x="43.6" y="65.4" width="12.8" height="12.8" fill="none" stroke="currentColor" stroke-width="1"/>
<text x="50" y="75.6" font-size="9.4" text-anchor="middle" class="doc-stamp__glyph">印</text>
</svg>`
}

/** 사각직인 — 두 겹 테두리 안에 법인명 · 직위 · 印 */
function squareSealSvg() {
  return `<svg class="doc-stamp__svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
<rect x="3" y="3" width="94" height="94" rx="1.5" fill="none" stroke="currentColor" stroke-width="3.1"/>
<rect x="8.4" y="8.4" width="83.2" height="83.2" rx="0.8" fill="none" stroke="currentColor" stroke-width="0.8"/>
<text x="50" y="32" font-size="11.2" text-anchor="middle" class="doc-stamp__glyph" letter-spacing="0.6">(주)대한테크</text>
<text x="50" y="51" font-size="10.4" text-anchor="middle" class="doc-stamp__glyph" letter-spacing="1.4">대표이사</text>
<line x1="15" y1="59" x2="85" y2="59" stroke="currentColor" stroke-width="0.8"/>
<text x="50" y="80" font-size="12.6" text-anchor="middle" class="doc-stamp__glyph">印</text>
</svg>`
}

/** 개인 인장 — 사각 테두리 안에 이름과 印 */
function personalSealSvg() {
  return `<svg class="doc-stamp__svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
<rect x="5" y="5" width="90" height="90" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.8"/>
<rect x="10.4" y="10.4" width="79.2" height="79.2" fill="none" stroke="currentColor" stroke-width="0.7"/>
<text x="50" y="49" font-size="21" text-anchor="middle" class="doc-stamp__glyph" letter-spacing="2">김대한</text>
<text x="50" y="79" font-size="13" text-anchor="middle" class="doc-stamp__glyph">印</text>
</svg>`
}

export function sealSvg(seal, uid = 'seal') {
  if (seal === 'square') return squareSealSvg()
  if (seal === 'personal') return personalSealSvg()
  return corporateSealSvg(uid)
}

/* ---------------------------------- 도장 ---------------------------------- */

/**
 * 도장 한 개를 만듭니다. `home` 에는 처음(템플릿 기본) 위치를 함께 담아
 * "원본 위치로" 되돌리기에 씁니다.
 */
export function createStamp(preset = {}) {
  const x = clampNumber(preset.x, -5, 100, 66)
  const y = clampNumber(preset.y, -5, 100, 80)
  const size = clampNumber(preset.size, STAMP_MIN_SIZE, STAMP_MAX_SIZE, 42)
  const opacity = clampNumber(preset.opacity, 0.2, 1, 0.92)
  const rotation = clampNumber(preset.rotation, -90, 90, -6)
  return {
    id: preset.id || nextStampId(),
    kind: preset.kind === 'image' ? 'image' : 'builtin',
    seal: SEAL_OPTIONS.some((option) => option.value === preset.seal) ? preset.seal : 'corporate',
    src: typeof preset.src === 'string' ? preset.src : '',
    name: typeof preset.name === 'string' ? preset.name : '',
    x,
    y,
    size,
    opacity,
    rotation,
    home: {
      x,
      y,
      size,
      opacity,
      rotation,
    },
  }
}

/** 도장 한 개의 HTML — 편집 모드에서만 손잡이(handle)를 그립니다. */
export function stampHtml(stamp, { editable = false, selected = false } = {}) {
  if (!stamp) return ''
  const style = [
    `left: ${round(stamp.x)}%`,
    `top: ${round(stamp.y)}%`,
    `width: ${round(stamp.size)}mm`,
    `opacity: ${round(stamp.opacity, 3)}`,
    `transform: rotate(${round(stamp.rotation, 1)}deg)`,
  ].join('; ')

  let inner
  if (stamp.kind === 'image' && stamp.src) {
    inner = `<img class="doc-stamp__img" src="${esc(stamp.src)}" alt="" draggable="false">`
  } else {
    inner = sealSvg(stamp.seal, stamp.id)
  }

  const handle = editable ? '<span class="doc-stamp__handle" aria-hidden="true"></span>' : ''
  const classes = ['doc-stamp']
  if (selected) classes.push('is-selected')
  return `<div class="${classes.join(' ')}" data-stamp-id="${esc(stamp.id)}" data-stamp-kind="${esc(
    stamp.kind,
  )}" style="${style}">${inner}${handle}</div>`
}

export function buildStampLayerHtml(overlayState, { editable = false, selectedId = '' } = {}) {
  const stamps = Array.isArray(overlayState?.stamps) ? overlayState.stamps : []
  if (!overlayState?.showStamp || !stamps.length) return ''
  return stamps
    .map((stamp) => stampHtml(stamp, { editable, selected: Boolean(selectedId) && stamp.id === selectedId }))
    .join('\n')
}

/* -------------------------------- 워터마크 -------------------------------- */

export const DEFAULT_WATERMARK = {
  text: '대외비',
  mode: 'tiled',
  size: 54,
  opacity: 0.1,
  rotation: -30,
  color: '#b91c1c',
}

export const WATERMARK_PRESETS = [
  { label: '대외비', text: '대외비', mode: 'tiled', size: 54, opacity: 0.1, rotation: -30, color: '#b91c1c' },
  {
    label: '사본 (COPY)',
    text: '사본 (COPY)',
    mode: 'tiled',
    size: 46,
    opacity: 0.09,
    rotation: -30,
    color: '#334155',
  },
  {
    label: '(주)대한테크',
    text: '(주)대한테크',
    mode: 'single',
    size: 104,
    opacity: 0.1,
    rotation: -26,
    color: '#1e3a8a',
  },
  { label: '검수용', text: '검수용', mode: 'single', size: 128, opacity: 0.11, rotation: -24, color: '#0f766e' },
]

export const WATERMARK_TILES = 18

export function normalizeWatermark(input = {}) {
  const source = input && typeof input === 'object' ? input : {}
  return {
    text: String(source.text ?? DEFAULT_WATERMARK.text).slice(0, 40),
    mode: source.mode === 'tiled' ? 'tiled' : 'single',
    size: clampNumber(source.size, 24, 240, DEFAULT_WATERMARK.size),
    opacity: clampNumber(source.opacity, 0.03, 0.5, DEFAULT_WATERMARK.opacity),
    rotation: clampNumber(source.rotation, -60, 60, DEFAULT_WATERMARK.rotation),
    color: /^#[0-9a-fA-F]{6}$/.test(String(source.color || '')) ? String(source.color) : DEFAULT_WATERMARK.color,
  }
}

export function buildWatermarkLayerHtml(watermark) {
  const wm = normalizeWatermark(watermark)
  const text = wm.text.trim()
  if (!text) return ''

  const color = esc(wm.color)
  const layerStyle = `opacity: ${round(wm.opacity, 3)}; color: ${color}`

  if (wm.mode === 'tiled') {
    const tileSize = round(wm.size * 0.42, 1)
    const tile = `<span class="doc-watermark__text" style="font-size: ${tileSize}px; transform: rotate(${round(
      wm.rotation,
      1,
    )}deg)">${esc(text)}</span>`
    return `<div class="doc-watermark doc-watermark--tiled" style="${layerStyle}" aria-hidden="true"><div class="doc-watermark__grid">${Array.from(
      { length: WATERMARK_TILES },
      () => tile,
    ).join('')}</div></div>`
  }

  return `<div class="doc-watermark doc-watermark--single" style="${layerStyle}" aria-hidden="true"><span class="doc-watermark__text" style="font-size: ${round(
    wm.size,
    1,
  )}px; transform: rotate(${round(wm.rotation, 1)}deg)">${esc(text)}</span></div>`
}

/**
 * 인쇄용 · 독립 실행형 HTML 용 — 워터마크 레이어 + 도장 레이어를 한 덩어리로.
 * (앱 화면에서는 두 레이어를 각각 v-html 로 넣습니다.)
 */
export function buildOverlayLayersHtml(overlayState, options = {}) {
  const watermark = overlayState?.showWatermark ? buildWatermarkLayerHtml(overlayState.watermark) : ''
  const stamps = buildStampLayerHtml(overlayState, options)
  const parts = []
  if (watermark) parts.push(`<div class="doc-watermark-layer">${watermark}</div>`)
  if (stamps) parts.push(`<div class="doc-stamp-layer">${stamps}</div>`)
  return parts.join('\n')
}

export const OVERLAY_BOX = MM_BOX
