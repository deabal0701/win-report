/**
 * CSS 색상 문자열(rgb/hex)을 <input type="color">가 받는 #rrggbb 형식으로 바꿉니다.
 */
export function toHex(color, fallback = '#000000') {
  if (!color) return fallback
  const value = String(color).trim()

  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase()
  if (/^#[0-9a-f]{3}$/i.test(value)) {
    return (
      '#' +
      value
        .slice(1)
        .split('')
        .map((ch) => ch + ch)
        .join('')
    ).toLowerCase()
  }

  const match = value.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i)
  if (match) {
    return (
      '#' +
      [match[1], match[2], match[3]]
        .map((n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0'))
        .join('')
    )
  }

  return fallback
}
