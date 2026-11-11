import { useState } from "react"
import type { Editor } from "@tiptap/react"

import { XIcon } from "@/components/tiptap-icons/x-icon"

import { PageDocxDocumentSettingsContent } from "@/components/tiptap-templates/page-docx/sidebar/page-docx-document-settings-content"
import { PageDocxFooterPagination } from "@/components/tiptap-templates/page-docx/sidebar/page-docx-footer-pagination"
import { PageDocxHeaderFooterSettingsContent } from "@/components/tiptap-templates/page-docx/sidebar/page-docx-header-footer-settings-content"

import { Button } from "@/components/tiptap-ui-primitive/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/tiptap-ui-primitive/sidebar"

import "./page-docx-sidebar.scss"
import { ButtonGroup } from "@/components/tiptap-ui-primitive/button-group"

export type SidebarTabType = "document" | "headers-footers"

export function PageDocxSidebar({
  mainEditor,
  activeTab: controlledActiveTab,
  onActiveTabChange,
  onClose,
}: {
  mainEditor: Editor | null
  activeTab?: SidebarTabType
  onActiveTabChange?: (tab: SidebarTabType) => void
  onClose?: () => void
}) {
  const [internalTab, setInternalTab] =
    useState<SidebarTabType>("headers-footers")

  const activeTab = controlledActiveTab ?? internalTab
  const setActiveTab = (tab: SidebarTabType) => {
    setInternalTab(tab)
    onActiveTabChange?.(tab)
  }

  const handleSidebarClose = () => {
    if (onClose) {
      onClose()
    } else if (mainEditor) {
      mainEditor.commands.closeHeaderFooterEditors()
    }
  }

  return (
    <Sidebar className="page-docx-sidebar" breakpoint="sm">
      <SidebarHeader>
        <ButtonGroup className="tiptap-panel-tabs">
          <ButtonGroup>
            <Button
              data-size="small"
              data-active={activeTab === "document"}
              onClick={() => setActiveTab("document")}
            >
              <span className="tiptap-button-text">Document</span>
            </Button>
          </ButtonGroup>
          <ButtonGroup>
            <Button
              data-size="small"
              data-active={activeTab === "headers-footers"}
              onClick={() => setActiveTab("headers-footers")}
            >
              <span className="tiptap-button-text">Headers & footers</span>
            </Button>
          </ButtonGroup>
        </ButtonGroup>

        <Button
          data-style="ghost"
          onClick={handleSidebarClose}
          aria-label="Close sidebar"
        >
          <XIcon className="tiptap-button-icon" />
        </Button>
      </SidebarHeader>

      <SidebarContent>
        {activeTab === "headers-footers" && (
          <PageDocxHeaderFooterSettingsContent editor={mainEditor} />
        )}

        {activeTab === "document" && (
          <PageDocxDocumentSettingsContent editor={mainEditor} />
        )}
      </SidebarContent>

      {activeTab === "headers-footers" && (
        <SidebarFooter className="tiptap-panel-footer--paginated">
          <PageDocxFooterPagination editor={mainEditor} />
        </SidebarFooter>
      )}
    </Sidebar>
  )
}
