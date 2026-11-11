// One place to rebrand / re-point the app.
export const BRAND = {
  name: 'Study Workspace',
  edition: 'Local Edition',
  defaultBible: 'kjv',
  defaultRef: 'John 3:16',
};
/** Set NEXT_PUBLIC_ASSISTANT_URL to POST questions to your own LLM/RAG backend (see README). */
export const ASSISTANT_URL: string | undefined = process.env.NEXT_PUBLIC_ASSISTANT_URL || undefined;
/** Set NEXT_PUBLIC_API_BASE to switch the data layer from static files to a live backend (see README). */
export const API_BASE: string = process.env.NEXT_PUBLIC_API_BASE ?? '';
