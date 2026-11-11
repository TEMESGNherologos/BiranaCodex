import type { Editor, NodeWithPos } from "@tiptap/core"
import { Extension } from "@tiptap/core"
import type { EditorState, Transaction } from "@tiptap/pm/state"
import { getSelectedNodesOfType } from "@/lib/tiptap-utils"
import { updateNodesAttr } from "@/lib/tiptap-utils"

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    nodeAlignment: {
      setNodeTextAlign: (textAlign: string) => ReturnType
      unsetNodeTextAlign: () => ReturnType
      toggleNodeTextAlign: (textAlign: string) => ReturnType
      setNodeVAlign: (verticalAlign: string) => ReturnType
      unsetNodeVAlign: () => ReturnType
      toggleNodeVAlign: (verticalAlign: string) => ReturnType
      setNodeAlignment: (
        textAlign?: string,
        verticalAlign?: string
      ) => ReturnType
      unsetNodeAlignment: () => ReturnType
    }
  }
}

export interface NodeAlignmentOptions {
  /**
   * Node types that should support alignment
   * @default ["paragraph", "heading", "blockquote", "tableCell", "tableHeader"]
   */
  types: string[]
  /**
   * Use inline style instead of data attribute
   * @default true
   */
  useStyle?: boolean
  /**
   * Valid text alignment values
   * @default ["left", "center", "right", "justify"]
   */
  textAlignValues: string[]
  /**
   * Valid vertical alignment values
   * @default ["top", "middle", "bottom"]
   */
  verticalAlignValues: string[]
  /**
   * The node attribute that stores the text alignment. Set it to an attribute
   * the node types already define, such as the table cell's `align`, so the
   * alignment lands where those nodes render and export it.
   * @default "nodeTextAlign"
   */
  textAlignAttributeName: string
  /**
   * The node attribute that stores the vertical alignment, such as
   * ConvertKit's `verticalAlign` on table cells.
   * @default "nodeVerticalAlign"
   */
  verticalAlignAttributeName: string
}

const DEFAULT_TEXT_ALIGN_ATTRIBUTE_NAME = "nodeTextAlign"
const DEFAULT_VERTICAL_ALIGN_ATTRIBUTE_NAME = "nodeVerticalAlign"

/**
 * The attributes the editor's NodeAlignment extension writes, for UI that
 * reads or sets the alignment. Returns the defaults when it is missing.
 */
export function getNodeAlignmentAttributeNames(editor: Editor | null): {
  textAlign: string
  verticalAlign: string
} {
  const options = editor?.extensionManager.extensions.find(
    (extension) => extension.name === "nodeAlignment"
  )?.options
  const textAlign: unknown = options?.textAlignAttributeName
  const verticalAlign: unknown = options?.verticalAlignAttributeName

  return {
    textAlign:
      typeof textAlign === "string"
        ? textAlign
        : DEFAULT_TEXT_ALIGN_ATTRIBUTE_NAME,
    verticalAlign:
      typeof verticalAlign === "string"
        ? verticalAlign
        : DEFAULT_VERTICAL_ALIGN_ATTRIBUTE_NAME,
  }
}

function getToggleValue(
  targets: NodeWithPos[],
  attributeName: string,
  inputValue: string
): string | null {
  if (targets.length === 0) return null

  for (const target of targets) {
    const currentValue = target.node.attrs?.[attributeName] ?? null
    if (currentValue !== inputValue) {
      return inputValue
    }
  }
  return null
}

export const NodeAlignment = Extension.create<NodeAlignmentOptions>({
  name: "nodeAlignment",

  addOptions() {
    return {
      types: ["paragraph", "heading", "blockquote", "tableCell", "tableHeader"],
      useStyle: true,
      textAlignValues: ["left", "center", "right", "justify"],
      verticalAlignValues: ["top", "middle", "bottom"],
      textAlignAttributeName: DEFAULT_TEXT_ALIGN_ATTRIBUTE_NAME,
      verticalAlignAttributeName: DEFAULT_VERTICAL_ALIGN_ATTRIBUTE_NAME,
    }
  },

  addGlobalAttributes() {
    const { textAlignAttributeName, verticalAlignAttributeName } = this.options

    return [
      {
        types: this.options.types,
        attributes: {
          [textAlignAttributeName]: {
            default: null as string | null,

            parseHTML: (element: HTMLElement) => {
              const styleAlign = element.style?.textAlign
              if (
                styleAlign &&
                this.options.textAlignValues.includes(styleAlign)
              ) {
                return styleAlign
              }

              const dataAlign = element.getAttribute("data-node-text-align")
              if (
                dataAlign &&
                this.options.textAlignValues.includes(dataAlign)
              ) {
                return dataAlign
              }
              return null
            },

            renderHTML: (attributes) => {
              const align = attributes[textAlignAttributeName] as string | null
              if (!align || !this.options.textAlignValues.includes(align))
                return {}

              if (this.options.useStyle) {
                return { style: `text-align: ${align}` }
              } else {
                return { "data-node-text-align": align }
              }
            },
          },

          [verticalAlignAttributeName]: {
            default: null as string | null,

            parseHTML: (element: HTMLElement) => {
              const styleVAlign = element.style?.verticalAlign
              if (
                styleVAlign &&
                this.options.verticalAlignValues.includes(styleVAlign)
              ) {
                return styleVAlign
              }
              const dataVAlign = element.getAttribute(
                "data-node-vertical-align"
              )
              if (
                dataVAlign &&
                this.options.verticalAlignValues.includes(dataVAlign)
              ) {
                return dataVAlign
              }
              return null
            },

            renderHTML: (attributes) => {
              const vAlign = attributes[verticalAlignAttributeName] as
                string | null
              if (!vAlign || !this.options.verticalAlignValues.includes(vAlign))
                return {}

              if (this.options.useStyle) {
                return { style: `vertical-align: ${vAlign}` }
              } else {
                return { "data-node-vertical-align": vAlign }
              }
            },
          },
        },
      },
    ]
  },

  addCommands() {
    const { textAlignAttributeName, verticalAlignAttributeName } = this.options

    const executeAlignmentCommand = (
      attributeName: string,
      getTargetValue: (
        targets: NodeWithPos[],
        inputValue?: string
      ) => string | null
    ) => {
      return (inputValue?: string) =>
        ({ state, tr }: { state: EditorState; tr: Transaction }) => {
          const targets = getSelectedNodesOfType(
            state.selection,
            this.options.types
          )
          if (targets.length === 0) return false
          const targetValue = getTargetValue(targets, inputValue)
          return updateNodesAttr(tr, targets, attributeName, targetValue)
        }
    }

    return {
      // TEXT ALIGN
      setNodeTextAlign: executeAlignmentCommand(
        textAlignAttributeName,
        (_, inputValue) => {
          if (!inputValue || !this.options.textAlignValues.includes(inputValue))
            return null
          return inputValue
        }
      ),
      unsetNodeTextAlign: executeAlignmentCommand(
        textAlignAttributeName,
        () => null
      ),
      toggleNodeTextAlign: executeAlignmentCommand(
        textAlignAttributeName,
        (targets, inputValue) => {
          if (!inputValue || !this.options.textAlignValues.includes(inputValue))
            return null
          return getToggleValue(targets, textAlignAttributeName, inputValue)
        }
      ),

      // VERTICAL ALIGN
      setNodeVAlign: executeAlignmentCommand(
        verticalAlignAttributeName,
        (_, inputValue) => {
          if (
            !inputValue ||
            !this.options.verticalAlignValues.includes(inputValue)
          )
            return null
          return inputValue
        }
      ),
      unsetNodeVAlign: executeAlignmentCommand(
        verticalAlignAttributeName,
        () => null
      ),
      toggleNodeVAlign: executeAlignmentCommand(
        verticalAlignAttributeName,
        (targets, inputValue) => {
          if (
            !inputValue ||
            !this.options.verticalAlignValues.includes(inputValue)
          )
            return null
          return getToggleValue(targets, verticalAlignAttributeName, inputValue)
        }
      ),

      // BOTH
      setNodeAlignment:
        (textAlign?: string, verticalAlign?: string) =>
        ({ state, tr }: { state: EditorState; tr: Transaction }) => {
          const targets = getSelectedNodesOfType(
            state.selection,
            this.options.types
          )
          if (targets.length === 0) return false

          let hasChanges = false

          for (const { node, pos } of targets) {
            const newAttrs = { ...node.attrs }

            if (textAlign && this.options.textAlignValues.includes(textAlign)) {
              newAttrs[textAlignAttributeName] = textAlign
              hasChanges = true
            }

            if (
              verticalAlign &&
              this.options.verticalAlignValues.includes(verticalAlign)
            ) {
              newAttrs[verticalAlignAttributeName] = verticalAlign
              hasChanges = true
            }

            if (hasChanges) tr.setNodeMarkup(pos, undefined, newAttrs)
          }

          return hasChanges
        },

      unsetNodeAlignment:
        () =>
        ({ state, tr }: { state: EditorState; tr: Transaction }) => {
          const targets = getSelectedNodesOfType(
            state.selection,
            this.options.types
          )
          if (targets.length === 0) return false

          let hasChanges = false

          for (const { node, pos } of targets) {
            const hasText = node.attrs?.[textAlignAttributeName] ?? null
            const hasV = node.attrs?.[verticalAlignAttributeName] ?? null

            if (hasText || hasV) {
              const newAttrs = {
                ...node.attrs,
                [textAlignAttributeName]: null,
                [verticalAlignAttributeName]: null,
              }
              tr.setNodeMarkup(pos, undefined, newAttrs)
              hasChanges = true
            }
          }

          return hasChanges
        },
    }
  },
})
