import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextStyle from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
import TableRow from '@tiptap/extension-table-row'
import { CustomTable } from '../extensions/CustomTable'
import { CustomTableCell, CustomTableHeader } from '../extensions/CustomTableCell'
import { FORM_EXTENSIONS } from '../extensions/FormFieldNodes'
import { DOC_BLOCK_EXTENSIONS } from '../extensions/DocBlockNodes'

/**
 * Tiptap 확장 목록 팩토리.
 * 루트 편집기(App.vue)와 문서 양식 편집기(DocEditorModal)가 같은 구성을 씁니다.
 */
export function createEditorExtensions({ extraExtensions = [], docBlocks = true } = {}) {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
    }),
    Underline,
    TextStyle,
    Color,
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    CustomTable.configure({ resizable: false }),
    TableRow,
    CustomTableHeader,
    CustomTableCell,
    ...(docBlocks ? DOC_BLOCK_EXTENSIONS : []),
    ...FORM_EXTENSIONS,
    ...extraExtensions,
  ]
}
