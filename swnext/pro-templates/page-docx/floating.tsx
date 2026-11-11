import {
  useState,
  type CSSProperties,
  type FC,
  type PropsWithChildren,
} from "react"
import "./floating.scss"

import { Card, CardBody } from "@/components/tiptap-ui-primitive/card"
import { Button } from "@/components/tiptap-ui-primitive/button"
import { Badge } from "@/components/tiptap-ui-primitive/badge"

import { CloseIcon } from "@/components/tiptap-icons/close-icon"
import { RefreshCcwIcon } from "@/components/tiptap-icons/refresh-ccw-icon"
import { ArrowDownToLineIcon } from "@/components/tiptap-icons/arrow-down-to-line-icon"

/* -------------------------------------------------------------------------- */
/* Utilities                                                                  */
/* -------------------------------------------------------------------------- */

function FloatingCard({
  children,
  style,
}: PropsWithChildren<{ style?: CSSProperties }>) {
  return (
    <div className="floating" style={style}>
      <Card>
        <CardBody>{children}</CardBody>
      </Card>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* NoteBanner                                                                 */
/* -------------------------------------------------------------------------- */

interface NoteBannerProps {
  message: string
  onDismiss?: () => void
  style?: CSSProperties
}

export function NoteBanner({ message, onDismiss, style }: NoteBannerProps) {
  const [visible, setVisible] = useState(true)

  const dismiss = () => {
    setVisible(false)
    onDismiss?.()
  }

  if (!visible) return null

  return (
    <FloatingCard style={style}>
      <div className="note-banner-content">
        <div className="note-banner-message">
          <span>{message}</span>
        </div>

        <Button
          onClick={dismiss}
          aria-label="Dismiss"
          data-style="ghost"
          data-size="small"
        >
          <CloseIcon className="tiptap-button-icon" />
        </Button>
      </div>
    </FloatingCard>
  )
}

/* -------------------------------------------------------------------------- */
/* DocxPreviewBar                                                             */
/* -------------------------------------------------------------------------- */

interface DocxPreviewBarProps {
  label?: string
  status?: string
  floating?: boolean
  onRefresh?: () => void
  onRefreshLabel?: string
  onRefreshLoading?: boolean
  onDownload?: () => void
  onDownloadLabel?: string
  canDownload?: boolean
  style?: CSSProperties
}

export const DocxPreviewBar: FC<DocxPreviewBarProps> = ({
  label,
  status,
  floating = false,
  onRefresh,
  onRefreshLabel,
  onRefreshLoading = false,
  onDownload,
  onDownloadLabel,
  canDownload = true,
  style,
}) => {
  const actionCount = Number(Boolean(onRefresh)) + Number(Boolean(onDownload))

  const hasInfo = Boolean(label || status)
  const hasActions = Boolean(onRefresh || onDownload)

  const content = (
    <div className="docx-preview-bar">
      {hasInfo && (
        <div className="docx-preview-bar-info" data-actions={actionCount}>
          {label && <Badge>{label}</Badge>}
          {status && <Badge variant="yellow">{status}</Badge>}
        </div>
      )}

      {hasActions && (
        <div className="docx-preview-bar-actions">
          {onRefresh && (
            <Button
              onClick={onRefresh}
              aria-label="Refresh preview"
              tooltip="Update preview"
              data-size="small"
              data-style="ghost"
              disabled={onRefreshLoading}
            >
              {onRefreshLabel && (
                <span className="tiptap-button-text">{onRefreshLabel}</span>
              )}
              <RefreshCcwIcon className="tiptap-button-icon" />
            </Button>
          )}

          {onDownload && (
            <Button
              onClick={onDownload}
              aria-label="Download file"
              tooltip="Export DOCX"
              data-size="small"
              data-style="ghost"
              disabled={!canDownload}
            >
              {onDownloadLabel && (
                <span className="tiptap-button-text">{onDownloadLabel}</span>
              )}
              <ArrowDownToLineIcon className="tiptap-button-icon" />
            </Button>
          )}
        </div>
      )}
    </div>
  )

  return floating ? (
    <FloatingCard style={style}>{content}</FloatingCard>
  ) : (
    content
  )
}
