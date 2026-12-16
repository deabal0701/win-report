// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { createApp, nextTick } from 'vue'
import App from '../src/App.vue'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

describe('App smoke test', () => {
  it('mounts, inserts a dragged-style component, previews with substituted values', async () => {
    if (!Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () => ({
        length: 0,
        item: () => null,
        [Symbol.iterator]: function* () {},
      })
    }
    if (!Range.prototype.getBoundingClientRect) {
      Range.prototype.getBoundingClientRect = () => ({
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
        width: 0,
        height: 0,
      })
    }
    document.elementFromPoint = () => null

    // 메인 화면은 리포트 목록이므로, 견적서 문서를 주소로 바로 열어 편집기부터 시작합니다.
    window.history.replaceState({}, '', '/?template=quote')

    const root = document.createElement('div')
    document.body.appendChild(root)
    const app = createApp(App)
    app.mount(root)
    await nextTick()
    await sleep(60)
    await nextTick()

    const pm = root.querySelector('.ProseMirror')
    expect(pm).toBeTruthy()
    expect(pm.textContent).toContain('견 적 서')
    expect(pm.querySelectorAll('table').length).toBeGreaterThan(0)
    expect(root.querySelectorAll('.tb-btn').length).toBeGreaterThan(10)
    expect(root.querySelectorAll('.palette-item').length).toBe(5)

    // 팔레트 클릭으로 텍스트 컴포넌트 삽입
    const firstItem = root.querySelector('.palette-item')
    firstItem.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(30)
    await nextTick()
    expect(root.querySelectorAll('.pf-chip').length).toBe(1)
    expect(root.querySelectorAll('.field-value-row').length).toBe(1)

    // 표 삽입 버튼 (툴바)
    const tableCountBefore = pm.querySelectorAll('table').length
    const insertTableBtn = Array.from(root.querySelectorAll('.tb-btn')).find((b) =>
      b.textContent.includes('표 삽입'),
    )
    insertTableBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(20)
    expect(pm.querySelectorAll('table').length).toBe(tableCountBefore + 1)

    // 팔레트 드래그 & 드롭 (dataTransfer 모의)
    const dt = {
      types: ['application/x-vue-report-component'],
      dropEffect: 'copy',
      getData: (type) =>
        type === 'application/x-vue-report-component'
          ? JSON.stringify({ kind: 'form-component', nodeName: 'formSelect' })
          : '',
    }
    const dragOver = new Event('dragover', { bubbles: true, cancelable: true })
    Object.defineProperty(dragOver, 'dataTransfer', { value: dt })
    pm.dispatchEvent(dragOver)
    expect(dragOver.defaultPrevented).toBe(true)

    const drop = new Event('drop', { bubbles: true, cancelable: true })
    Object.defineProperty(drop, 'dataTransfer', { value: dt })
    pm.dispatchEvent(drop)
    await nextTick()
    await sleep(20)
    await nextTick()
    expect(root.querySelectorAll('.pf-chip').length).toBe(2)
    expect(root.querySelectorAll('.field-value-row').length).toBe(2)

    // JSON 데이터 수정
    const jsonArea = root.querySelector('.json-editor')
    jsonArea.value = jsonArea.value.replace('(주)대한테크', '(주)테스트컴퍼니')
    jsonArea.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    // 미리보기 전환
    const previewBtn = Array.from(root.querySelectorAll('.mode-switch button')).find((b) =>
      b.textContent.includes('미리보기'),
    )
    previewBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    await sleep(30)

    const preview = root.querySelector('.preview-content')
    expect(preview).toBeTruthy()
    expect(preview.textContent).toContain('(주)테스트컴퍼니')
    expect(preview.textContent).not.toContain('{{회사명}}')
    const inputs = preview.querySelectorAll('input[data-pf-field]')
    expect(inputs.length).toBe(1)

    inputs[0].value = '테스트값'
    inputs[0].dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()

    const printDoc = root.querySelector('.print-only')
    expect(printDoc).toBeTruthy()
    expect(printDoc.innerHTML).toContain('value="테스트값"')
    expect(printDoc.innerHTML).toContain('(주)테스트컴퍼니')

    app.unmount()
    root.remove()
    window.history.replaceState({}, '', '/')
  })
})
