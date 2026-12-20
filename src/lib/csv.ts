/**
 * LIKEFOOD - CSV helpers for admin exports.
 * Every cell is quoted with inner quotes doubled, and text cells that a spreadsheet would treat as a
 * formula (starting with = + - @, tab or CR) are prefixed with an apostrophe (CSV/formula injection).
 */

const FORMULA_START_RE = /^[=+\-@\t\r]/;

export function csvCell(value: unknown): string {
    if (value === null || value === undefined) return "\"\"";
    if (typeof value === "number" || typeof value === "bigint") {
        return Number.isFinite(Number(value)) ? `"${String(value)}"` : "\"\"";
    }
    let text = value instanceof Date ? value.toISOString() : String(value);
    if (FORMULA_START_RE.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, "\"\"")}"`;
}

export function csvRow(values: unknown[]): string {
    return values.map(csvCell).join(",");
}

/** Build a CSV document (UTF-8 BOM so Excel shows Vietnamese correctly, CRLF line endings). */
export function toCsv(headers: string[], rows: unknown[][]): string {
    return "\uFEFF" + [csvRow(headers), ...rows.map(csvRow)].join("\r\n");
}
