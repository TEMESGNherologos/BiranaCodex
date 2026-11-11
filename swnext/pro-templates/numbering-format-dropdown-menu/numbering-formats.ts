export type NumberingFormat =
  | "decimal" // 1. 2. 3.
  | "decimal-paren" // 1) 2) 3)
  | "decimal-nested" // 1. 1.1. 1.1.1.
  | "upper-alpha" // A. B. C.
  | "lower-alpha" // a. b. c.
  | "upper-roman" // I. II. III.
  | "lower-roman" // i. ii. iii.
  | "decimal-zero" // 01. 02. 03.

/**
 * The built-in numbering format ids, in the order the dropdown presents them.
 * Used as the default `formats` for the button and dropdown; pass a narrower
 * (or reordered) list to limit the choices to the formats you registered with
 * the extension.
 */
export const NUMBERING_FORMAT_IDS: NumberingFormat[] = [
  "decimal",
  "decimal-paren",
  "decimal-nested",
  "upper-alpha",
  "lower-alpha",
  "upper-roman",
  "lower-roman",
  "decimal-zero",
]
