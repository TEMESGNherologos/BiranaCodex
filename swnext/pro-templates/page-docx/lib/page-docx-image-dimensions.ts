import type { Editor } from "@tiptap/react"

const BODY_IMAGE = {
  src: "/images/tiptap-ui-placeholder-image.jpg",
  intrinsicWidth: 1152,
  intrinsicHeight: 640,
}

const INSERTION_BLOCK_SELECTOR =
  "p, li, blockquote, h1, h2, h3, h4, h5, h6, td, th"

interface ResolveImageDimensionsOptions {
  width: unknown
  height: unknown
  renderedWidth: number
  renderedHeight: number
  naturalWidth: number
  naturalHeight: number
}

export interface PageDocxImageDimensions {
  width: number
  height: number
}

interface PageDocxBodyImageAttributes extends PageDocxImageDimensions {
  src: string
}

function positiveDimension(value: unknown): number | null {
  const dimension = Number(value)
  return Number.isFinite(dimension) && dimension > 0 ? dimension : null
}

function roundedDimension(value: number): number {
  return Math.max(1, Math.round(value))
}

/**
 * Resolves a complete width/height pair without changing a pair that the user
 * already set. A missing side follows the image's intrinsic aspect ratio; when
 * both sides are absent, the dimensions currently rendered by the template are
 * used.
 */
export function resolvePageDocxImageDimensions({
  width,
  height,
  renderedWidth,
  renderedHeight,
  naturalWidth,
  naturalHeight,
}: ResolveImageDimensionsOptions): PageDocxImageDimensions | null {
  const explicitWidth = positiveDimension(width)
  const explicitHeight = positiveDimension(height)

  if (explicitWidth && explicitHeight) {
    return { width: explicitWidth, height: explicitHeight }
  }

  const validNaturalWidth = positiveDimension(naturalWidth)
  const validNaturalHeight = positiveDimension(naturalHeight)
  const aspectRatio =
    validNaturalWidth && validNaturalHeight
      ? validNaturalWidth / validNaturalHeight
      : null

  if (explicitWidth) {
    const resolvedHeight =
      aspectRatio !== null
        ? explicitWidth / aspectRatio
        : positiveDimension(renderedHeight)

    return resolvedHeight
      ? {
          width: explicitWidth,
          height: roundedDimension(resolvedHeight),
        }
      : null
  }

  if (explicitHeight) {
    const resolvedWidth =
      aspectRatio !== null
        ? explicitHeight * aspectRatio
        : positiveDimension(renderedWidth)

    return resolvedWidth
      ? {
          width: roundedDimension(resolvedWidth),
          height: explicitHeight,
        }
      : null
  }

  const fittedWidth =
    positiveDimension(renderedWidth) ?? validNaturalWidth ?? null
  if (!fittedWidth) return null

  const fittedHeight =
    aspectRatio !== null
      ? fittedWidth / aspectRatio
      : (positiveDimension(renderedHeight) ?? validNaturalHeight)

  return fittedHeight
    ? {
        width: roundedDimension(fittedWidth),
        height: roundedDimension(fittedHeight),
      }
    : null
}

function imageElementAt(
  editor: Editor,
  position: number
): HTMLImageElement | null {
  const dom = editor.view.nodeDOM(position)

  if (dom instanceof HTMLImageElement) return dom
  if (!(dom instanceof Element)) return null

  return dom.querySelector("img")
}

function selectionBlockWidth(editor: Editor): number {
  const domAtSelection = editor.view.domAtPos(editor.state.selection.from).node
  const element =
    domAtSelection instanceof Element
      ? domAtSelection
      : domAtSelection.parentElement
  const block = element?.closest<HTMLElement>(INSERTION_BLOCK_SELECTOR)

  return block?.clientWidth || editor.view.dom.clientWidth
}

export function createPageDocxBodyImageAttributes(
  editor: Editor
): PageDocxBodyImageAttributes {
  const availableWidth =
    positiveDimension(selectionBlockWidth(editor)) ?? BODY_IMAGE.intrinsicWidth
  const width = roundedDimension(
    Math.min(BODY_IMAGE.intrinsicWidth, availableWidth)
  )

  return {
    src: BODY_IMAGE.src,
    width,
    height: roundedDimension(
      width * (BODY_IMAGE.intrinsicHeight / BODY_IMAGE.intrinsicWidth)
    ),
  }
}

/**
 * Migrates legacy/imported image nodes that are missing a dimension. The
 * template writes the completed attributes back to the editor before export;
 * the exporter can therefore honor them literally without page-size policy.
 */
export async function ensurePageDocxImageDimensions(
  editor: Editor
): Promise<void> {
  const imagesToDecode: HTMLImageElement[] = []

  editor.state.doc.descendants((node, position) => {
    if (node.type.name !== "image") return
    if (
      positiveDimension(node.attrs.width) &&
      positiveDimension(node.attrs.height)
    ) {
      return
    }

    const image = imageElementAt(editor, position)
    if (image) imagesToDecode.push(image)
  })

  await Promise.allSettled(
    imagesToDecode.map(async (image) => {
      if (image.complete && image.naturalWidth > 0) return
      await image.decode()
    })
  )

  let transaction = editor.state.tr

  editor.state.doc.descendants((node, position) => {
    if (node.type.name !== "image") return

    const image = imageElementAt(editor, position)
    const dimensions = resolvePageDocxImageDimensions({
      width: node.attrs.width,
      height: node.attrs.height,
      renderedWidth: image?.clientWidth ?? 0,
      renderedHeight: image?.clientHeight ?? 0,
      naturalWidth: image?.naturalWidth ?? 0,
      naturalHeight: image?.naturalHeight ?? 0,
    })

    if (
      !dimensions ||
      (node.attrs.width === dimensions.width &&
        node.attrs.height === dimensions.height)
    ) {
      return
    }

    transaction = transaction.setNodeMarkup(position, undefined, {
      ...node.attrs,
      ...dimensions,
    })
  })

  if (transaction.docChanged) {
    editor.view.dispatch(transaction)
  }
}
