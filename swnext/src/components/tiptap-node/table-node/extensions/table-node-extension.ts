import type { ViewMutationRecord } from "@tiptap/pm/view"
import type {
  TableCellOptions,
  TableHeaderOptions,
  TableOptions,
  TableRowOptions,
} from "@tiptap/extension-table"
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table"
import type { Node } from "@tiptap/pm/model"
import type { CommandProps, Node as TiptapNode } from "@tiptap/core"
import { Extension, getRenderedAttributes } from "@tiptap/core"
import {
  addColumnAfter,
  addColumnBefore,
  cellAround,
  columnResizing,
  mergeCells,
  splitCell,
  tableEditing,
  TableView,
} from "@tiptap/pm/tables"
import type { Command as PMCommand } from "@tiptap/pm/state"
import { EditorState, Selection, TextSelection } from "@tiptap/pm/state"

import {
  EMPTY_CELL_WIDTH,
  RESIZE_MIN_WIDTH,
} from "@/components/tiptap-node/table-node/lib/tiptap-table-utils"

/**
 * prosemirror-tables' addColumn, mergeCells and splitCell map their positions
 * through the transaction's full mapping, which assumes the transaction is
 * empty when the command starts. In a tiptap chain all commands share one
 * transaction, so steps appended by earlier commands are applied to the
 * positions a second time and corrupt the table, e.g.
 * chain().addRowAfter().addColumnAfter() scatters cells and splits their
 * content. Running the command on a snapshot of the transaction's current
 * point restores that precondition; the resulting steps replay onto the
 * shared transaction unchanged because both docs are identical.
 */
function chainSafe(command: PMCommand) {
  return ({ state, tr, dispatch }: CommandProps) => {
    if (!dispatch) {
      return command(state, undefined)
    }

    const snapshot = EditorState.create({
      doc: tr.doc,
      selection: tr.selection,
    })

    return command(snapshot, (result) => {
      for (const step of result.steps) {
        tr.step(step)
      }

      if (result.selectionSet) {
        tr.setSelection(Selection.fromJSON(tr.doc, result.selection.toJSON()))
      }
    })
  }
}

function extendTableNode(baseTable: TiptapNode<TableOptions>) {
  return baseTable.extend<TableOptions>({
    addCommands() {
      return {
        ...this.parent?.(),
        addColumnBefore: () => chainSafe(addColumnBefore),
        addColumnAfter: () => chainSafe(addColumnAfter),
        mergeCells: () => chainSafe(mergeCells),
        splitCell: () => chainSafe(splitCell),
        mergeOrSplit: () =>
          chainSafe(
            (state, dispatch) =>
              mergeCells(state, dispatch) || splitCell(state, dispatch)
          ),
      }
    },

    addProseMirrorPlugins() {
      const isResizable = this.options.resizable

      const defaultCellMinWidth =
        this.options.cellMinWidth < EMPTY_CELL_WIDTH
          ? EMPTY_CELL_WIDTH
          : this.options.cellMinWidth

      return [
        ...(isResizable
          ? [
              columnResizing({
                handleWidth: this.options.handleWidth,
                cellMinWidth: RESIZE_MIN_WIDTH,
                defaultCellMinWidth,
                View: null,
                lastColumnResizable: this.options.lastColumnResizable,
              }),
            ]
          : []),
        tableEditing({
          allowTableNodeSelection: this.options.allowTableNodeSelection,
        }),
      ]
    },

    addNodeView() {
      return ({ node, HTMLAttributes, editor }) => {
        class TiptapTableView extends TableView {
          private readonly blockContainer: HTMLDivElement
          private readonly innerTableContainer: HTMLDivElement
          private readonly widgetsContainer: HTMLDivElement
          private readonly overlayContainer: HTMLDivElement

          declare readonly node: Node
          declare readonly minCellWidth: number
          private containerAttributes: Record<string, string>

          constructor(
            node: Node,
            minCellWidth: number,
            containerAttributes: Record<string, string>
          ) {
            super(node, minCellWidth)

            this.containerAttributes = containerAttributes ?? {}

            this.blockContainer = this.createBlockContainer()
            this.innerTableContainer = this.createInnerTableContainer()
            this.widgetsContainer = this.createWidgetsContainer()
            this.overlayContainer = this.createOverlayContainer()

            this.setupDOMStructure()
          }

          private createBlockContainer(): HTMLDivElement {
            const container = document.createElement("div")
            container.setAttribute("data-content-type", "table")

            this.applyContainerAttributes(container)
            return container
          }

          private createInnerTableContainer(): HTMLDivElement {
            const container = document.createElement("div")
            container.className = "table-container"
            return container
          }

          private createWidgetsContainer(): HTMLDivElement {
            const container = document.createElement("div")
            container.className = "table-controls"
            container.style.position = "relative"
            return container
          }

          private createOverlayContainer(): HTMLDivElement {
            const container = document.createElement("div")
            container.className = "table-selection-overlay-container"
            return container
          }

          private applyContainerAttributes(element: HTMLDivElement): void {
            Object.entries(this.containerAttributes).forEach(([key, value]) => {
              if (key !== "class" && value != null) {
                element.setAttribute(key, value)
              }
            })
          }

          /**
           * Re-renders the node's attributes onto the container when they
           * change, so values such as ConvertKit's cell margins follow it.
           */
          private syncContainerAttributes(node: Node): void {
            if (node.attrs === this.node.attrs) return

            const nextAttributes: Record<string, string> =
              getRenderedAttributes(node, editor.extensionManager.attributes)

            Object.keys(this.containerAttributes).forEach((key) => {
              if (key !== "class" && nextAttributes[key] == null) {
                this.blockContainer.removeAttribute(key)
              }
            })
            this.containerAttributes = nextAttributes
            this.applyContainerAttributes(this.blockContainer)
          }

          private setupDOMStructure(): void {
            const originalTable = this.dom
            const tableElement = originalTable.firstChild!

            // Move table into inner container
            this.innerTableContainer.appendChild(tableElement)

            // Build the hierarchy: blockContainer > originalTable > innerContainer + widgetsContainer
            originalTable.appendChild(this.innerTableContainer)
            originalTable.appendChild(this.widgetsContainer)
            originalTable.appendChild(this.overlayContainer)

            this.blockContainer.appendChild(originalTable)

            this.dom = this.blockContainer
          }

          update(node: Node): boolean {
            if (node.type !== this.node.type) {
              return false
            }

            this.syncContainerAttributes(node)

            return super.update(node)
          }

          ignoreMutation(mutation: ViewMutationRecord): boolean {
            const isInsideTable = this.table.contains(mutation.target)

            return !isInsideTable || super.ignoreMutation(mutation)
          }

          stopEvent(event: Event): boolean {
            const target = event.target
            if (!(target instanceof globalThis.Node)) return false
            return (
              this.widgetsContainer.contains(target) ||
              this.overlayContainer.contains(target)
            )
          }
        }

        const cellMinWidth =
          this.options.cellMinWidth < EMPTY_CELL_WIDTH
            ? EMPTY_CELL_WIDTH
            : this.options.cellMinWidth
        return new TiptapTableView(node, cellMinWidth, HTMLAttributes)
      }
    },
  })
}

function extendTableCellNode(baseTableCell: TiptapNode<TableCellOptions>) {
  return baseTableCell.extend<TableCellOptions>({
    addKeyboardShortcuts() {
      return {
        ...this.parent?.(),
        "Mod-a": () => {
          const { state, view } = this.editor
          const { selection, doc } = state

          const $anchor = selection.$anchor
          const cellPos = cellAround($anchor)
          if (!cellPos) {
            return false
          }

          const cellNode = doc.nodeAt(cellPos.pos)
          if (!cellNode || !cellNode.textContent) {
            return false
          }

          const from = cellPos.pos + 1
          const to = cellPos.pos + cellNode.nodeSize - 1

          if (from >= to) {
            return true
          }

          const $from = doc.resolve(from)
          const $to = doc.resolve(to)

          const nextSel = TextSelection.between($from, $to, 1)
          if (!nextSel) {
            return true
          }

          if (state.selection.eq(nextSel)) {
            return true
          }

          view.dispatch(state.tr.setSelection(nextSel))
          return true
        },
      }
    },
  })
}

export const TableNode = extendTableNode(Table)
const TableCellNode = extendTableCellNode(TableCell)

export interface TableNodeOptions {
  /**
   * If set to false, the table extension will not be registered
   * @example table: false
   */
  table: Partial<TableOptions> | false
  /**
   * If set to false, the table extension will not be registered
   * @example tableCell: false
   */
  tableCell: Partial<TableCellOptions> | false
  /**
   * If set to false, the table extension will not be registered
   * @example tableHeader: false
   */
  tableHeader: Partial<TableHeaderOptions> | false
  /**
   * If set to false, the table extension will not be registered
   * @example tableRow: false
   */
  tableRow: Partial<TableRowOptions> | false
}

export interface TableKitNodes {
  table: TiptapNode<TableOptions>
  tableCell: TiptapNode<TableCellOptions>
  tableHeader: TiptapNode<TableHeaderOptions>
  tableRow: TiptapNode<TableRowOptions>
}

/**
 * The table kit is a collection of table editor extensions.
 *
 * It’s a good starting point for building your own table in Tiptap.
 */
export function createTableKit(nodes: Partial<TableKitNodes> = {}) {
  const table = nodes.table ? extendTableNode(nodes.table) : TableNode
  const tableCell = nodes.tableCell
    ? extendTableCellNode(nodes.tableCell)
    : TableCellNode
  const tableHeader = nodes.tableHeader ?? TableHeader
  const tableRow = nodes.tableRow ?? TableRow

  return Extension.create<TableNodeOptions>({
    name: "tableKit",

    addExtensions() {
      const extensions = []

      if (this.options.table !== false) {
        extensions.push(table.configure(this.options.table))
      }

      if (this.options.tableCell !== false) {
        extensions.push(tableCell.configure(this.options.tableCell))
      }

      if (this.options.tableHeader !== false) {
        extensions.push(tableHeader.configure(this.options.tableHeader))
      }

      if (this.options.tableRow !== false) {
        extensions.push(tableRow.configure(this.options.tableRow))
      }

      return extensions
    },
  })
}

export const TableKit = createTableKit()
