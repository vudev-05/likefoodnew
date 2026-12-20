/**
 * LIKEFOOD - MB Bank transfer matching (pure, no DB access).
 *
 * A bank transfer confirms an order only when its description names that exact order
 * ("LIKEFOOD 123", "LIKEFOOD123" or "DH123") and it pays at least the expected VND amount.
 * Amount alone never confirms an order: two orders can share the same total.
 */

export interface BankTransaction {
    transactionID: number | string;
    amount: number; // VND
    description: string;
    type: "IN" | "OUT" | string;
}

/** True when the description references this exact order id (no partial-number matches). */
export function descriptionMentionsOrder(description: string, orderId: number | string): boolean {
    const id = String(orderId).trim();
    if (!/^\d+$/.test(id)) return false;
    const re = new RegExp(`(?:LIKEFOOD\\s*|\\bDH)0*${id}(?!\\d)`, "i");
    return re.test(description || "");
}

/** Order id named in a transfer description, or null. */
export function extractOrderId(description: string): number | null {
    const m = (description || "").match(/LIKEFOOD\s*(\d+)/i) || (description || "").match(/\bDH(\d+)/i);
    return m ? Number(m[1]) : null;
}

export function expectedVndAmount(totalUsd: number, rate: number): number {
    return Math.round(Number(totalUsd) * rate);
}

export function findMatchingTransfer<T extends BankTransaction>(
    transactions: T[],
    orderId: number | string,
    expectedVnd: number
): T | undefined {
    return transactions.find(
        (tx) => tx.type === "IN" && descriptionMentionsOrder(tx.description, orderId) && Number(tx.amount) >= expectedVnd
    );
}
