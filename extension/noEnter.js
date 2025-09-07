import { Extension } from '@tiptap/core'

const NoEnter = Extension.create({
  name: 'no-enter',

  addKeyboardShortcuts() {
    return {
      Enter: () => true, // Disable Enter key (prevent newline)
    }
  },
})

export default NoEnter
