# Tiptap Pro templates (not built by default)

These files come from the Tiptap template project you supplied and need **Tiptap Pro** packages
(`@tiptap-pro/extension-pages`, `extension-export-docx`, `extension-export-pdf`, `extension-ai`, `@tiptap-pro/provider`, …)
from the private registry `registry.tiptap.dev`. They were **not compiled or tested** here (that registry was not reachable
from the build environment) and are excluded from `tsconfig.json`, so the app builds without them.

| Path | What it is |
|---|---|
| `page-docx/`, `app-docx/` | The paginated Word-style editor (Tiptap Pages + DOCX/PDF export + Cloud collaboration). |
| `notion-like-editor.original.tsx`, `contexts/` | The original Notion-like editor wired to Tiptap Cloud collaboration and AI. |
| `ai/` | AI menu and "Improve" dropdown. |
| `numbering-format-dropdown-menu/` | Numbering-format control used by the Pages template. |
| `notion-like-editor-collaboration-users.tsx` | Avatars of collaborators. |
| `app-api/` | Server routes the AI / collaboration features call. |

To try them: copy `.npmrc.example` to `.npmrc`, export `TIPTAP_PRO_TOKEN`, `npm i` the Pro packages listed in the original
`package.json`, move the folders you want into `src/` (and add their routes to `src/app/`), and remove them from the
`exclude` list in `tsconfig.json`.

The app's own editors (`src/editors/`) use only public Tiptap packages and do not need any of this.
