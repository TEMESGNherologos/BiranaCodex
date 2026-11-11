import { mergeAttributes, Node, nodeInputRule } from "@tiptap/core"

import { Docx, type CustomNode } from "@tiptap-pro/extension-export-docx"
import type { CustomNode as PdfCustomNode } from "@tiptap-pro/extension-export-pdf"

export type PageNumberMentionType = "page" | "pages"

export interface PageNumberMentionOptions {
  pageToken: string
  totalToken: string
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function coerceMentionType(value: unknown): PageNumberMentionType {
  return value === "pages" ? "pages" : "page"
}

export const PageNumberMention = Node.create<PageNumberMentionOptions>({
  name: "pageNumberMention",

  group: "inline",
  inline: true,
  atom: true,
  selectable: true,

  addOptions() {
    return {
      pageToken: "page",
      totalToken: "pages",
    }
  },

  addAttributes() {
    return {
      type: {
        default: "page",
        parseHTML: (element) =>
          coerceMentionType(element.getAttribute("data-page-number-mention")),
        renderHTML: (attributes) => ({
          "data-page-number-mention": coerceMentionType(attributes.type),
        }),
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: "span[data-page-number-mention]",
      },
    ]
  },

  renderHTML({ HTMLAttributes, node }) {
    const type = coerceMentionType(node.attrs.type)
    const token =
      type === "pages" ? this.options.totalToken : this.options.pageToken

    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": this.name,
        class: "tiptap-page-number-mention",
      }),
      `{${token}}`,
    ]
  },

  renderText({ node }) {
    const type = coerceMentionType(node.attrs.type)
    const token =
      type === "pages" ? this.options.totalToken : this.options.pageToken

    return `{${token}}`
  },

  addInputRules() {
    const { pageToken, totalToken } = this.options
    const tokens = Array.from(
      new Set([pageToken, totalToken].map(escapeRegExp))
    )
    const find = new RegExp(`\\{(${tokens.join("|")})\\}$`)

    return [
      nodeInputRule({
        find,
        type: this.type,
        getAttributes: (match) => ({
          type: match[1] === pageToken ? "page" : "pages",
        }),
      }),
    ]
  },
})

export const pageNumberMentionDocxAdapter = {
  type: "pageNumberMention",
  render: (node: Parameters<CustomNode["render"]>[0]) =>
    new Docx.TextRun({
      children: [
        coerceMentionType(node.attrs?.type) === "pages"
          ? Docx.PageNumber.TOTAL_PAGES
          : Docx.PageNumber.CURRENT,
      ],
    }),
}

/**
 * The same adapter for export-pdf, which forwards it to `exportDocx`.
 * Temporary cast: export-pdf 0.7 types `CustomNode` with its own bundled copy
 * of the docx declarations, so the export-docx adapter is not assignable
 * although the runtime contract is identical.
 */
export const pageNumberMentionPdfAdapter =
  pageNumberMentionDocxAdapter as unknown as PdfCustomNode
