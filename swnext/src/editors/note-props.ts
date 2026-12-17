export type PropType = "text" | "tags" | "date" | "list" | "number" | "checkbox"
export interface NoteProp { id: string; key: string; type: PropType; value: string }
