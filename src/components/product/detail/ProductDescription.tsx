"use client";

/**
 * LIKEFOOD - Product description renderer.
 *
 * Product descriptions are written as: an intro paragraph, then sections such as
 *   "🌿 Đặc điểm nổi bật:" / "🌿 Highlights:"
 *   "• bullet line"
 * This component parses that structure and lays it out as readable blocks.
 * Older free-form descriptions fall back to plain paragraphs.
 */

import { useMemo } from "react";

export interface DescriptionSection {
    emoji: string;
    title: string;
    kind: "highlights" | "usage" | "storage" | "audience" | "info" | "other";
    bullets: string[];
    paragraphs: string[];
}

export interface ParsedDescription {
    intro: string[];
    sections: DescriptionSection[];
}

const HEADER_RE = /^(\p{Extended_Pictographic}[\u{FE0F}\u{200D}\p{Extended_Pictographic}]*|ℹ️?)\s*([^:•\n]{2,60}):\s*(.*)$/u;
const BULLET_RE = /^\s*(?:[•\-*·]|✔️?|✓)\s+/u;

function classify(title: string, emoji: string): DescriptionSection["kind"] {
    const t = title.toLowerCase();
    if (/nổi bật|highlight|đặc điểm|feature/.test(t) || emoji.startsWith("🌿")) return "highlights";
    if (/cách dùng|how to|sử dụng|enjoy|serving|chế biến/.test(t) || emoji.startsWith("🍽")) return "usage";
    if (/bảo quản|storage|store/.test(t) || emoji.startsWith("📦")) return "storage";
    if (/phù hợp|great for|dành cho|ideal|perfect for/.test(t) || emoji.startsWith("✅")) return "audience";
    if (/thông tin|product info|information|details/.test(t) || emoji.startsWith("ℹ")) return "info";
    return "other";
}

/** Legacy inline format: "… 🌿 Title: content 🍽️ Title: content" all on one line. */
function parseInline(text: string): ParsedDescription | null {
    const re = /(\p{Extended_Pictographic}\u{FE0F}?)\s*([\p{L}\s&]{2,40}):\s*/gu;
    const matches = [...text.matchAll(re)];
    if (matches.length === 0) return null;
    const intro = text.slice(0, matches[0].index).trim();
    const sections: DescriptionSection[] = matches.map((m, i) => {
        const start = (m.index ?? 0) + m[0].length;
        const end = i < matches.length - 1 ? matches[i + 1].index ?? text.length : text.length;
        const content = text.slice(start, end).trim();
        const parts = content.split(/\s*•\s*/).map((s) => s.trim()).filter(Boolean);
        const title = m[2].trim();
        return {
            emoji: m[1],
            title,
            kind: classify(title, m[1]),
            bullets: parts.length > 1 ? parts : [],
            paragraphs: parts.length > 1 ? [] : [content],
        };
    });
    return { intro: intro ? [intro] : [], sections };
}

export function parseDescription(text: string | null | undefined): ParsedDescription {
    if (!text || !text.trim()) return { intro: [], sections: [] };
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    const intro: string[] = [];
    const sections: DescriptionSection[] = [];
    let current: DescriptionSection | null = null;

    for (const raw of lines) {
        const line = raw.trim();
        if (!line) continue;
        const header = line.match(HEADER_RE);
        if (header && !BULLET_RE.test(line)) {
            const title = header[2].trim();
            current = { emoji: header[1], title, kind: classify(title, header[1]), bullets: [], paragraphs: [] };
            sections.push(current);
            if (header[3]?.trim()) current.paragraphs.push(header[3].trim());
            continue;
        }
        if (BULLET_RE.test(line)) {
            const content = line.replace(BULLET_RE, "").trim();
            if (current) current.bullets.push(content);
            else intro.push(content);
            continue;
        }
        if (current) current.paragraphs.push(line);
        else intro.push(line);
    }

    if (sections.length === 0) {
        const inline = parseInline(text);
        if (inline) return inline;
    }
    return { intro, sections };
}

/** "Xuất xứ: Trà Vinh" -> ["Xuất xứ", "Trà Vinh"] */
function splitKeyValue(line: string): [string, string] | null {
    const idx = line.indexOf(":");
    if (idx <= 0 || idx > 40) return null;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    return key && value ? [key, value] : null;
}

function Bullets({ items, tone }: { items: string[]; tone: "leaf" | "plain" }) {
    return (
        <ul className="space-y-2.5">
            {items.map((item, i) => {
                const kv = splitKeyValue(item);
                return (
                    <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-700">
                        <span
                            aria-hidden
                            className={`mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full ${tone === "leaf" ? "bg-emerald-500" : "bg-slate-300"}`}
                        />
                        <span>
                            {kv ? (
                                <>
                                    <span className="font-semibold text-slate-900">{kv[0]}:</span> {kv[1]}
                                </>
                            ) : (
                                item
                            )}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

interface ProductDescriptionProps {
    text: string | null | undefined;
    isVietnamese: boolean;
}

export default function ProductDescription({ text, isVietnamese }: ProductDescriptionProps) {
    const parsed = useMemo(() => parseDescription(text), [text]);

    if (parsed.intro.length === 0 && parsed.sections.length === 0) {
        return (
            <p className="text-slate-500">
                {isVietnamese ? "Sản phẩm này chưa có mô tả chi tiết." : "This product does not have a detailed description yet."}
            </p>
        );
    }

    const highlights = parsed.sections.filter((s) => s.kind === "highlights");
    const usage = parsed.sections.filter((s) => s.kind === "usage");
    const side = parsed.sections.filter((s) => s.kind === "storage" || s.kind === "audience");
    const info = parsed.sections.filter((s) => s.kind === "info");
    const other = parsed.sections.filter((s) => s.kind === "other");

    const renderBody = (s: DescriptionSection, tone: "leaf" | "plain") => (
        <>
            {s.paragraphs.map((p, i) => (
                <p key={i} className="mb-3 text-sm leading-relaxed text-slate-700">{p}</p>
            ))}
            {s.bullets.length > 0 && <Bullets items={s.bullets} tone={tone} />}
        </>
    );

    const heading = (s: DescriptionSection) => (
        <h3 className="mb-4 flex items-center gap-2.5 font-outfit text-lg font-bold text-slate-900">
            <span aria-hidden className="text-xl leading-none">{s.emoji}</span>
            {s.title}
        </h3>
    );

    return (
        <div className="space-y-8">
            {parsed.intro.length > 0 && (
                <div className="max-w-[68ch] space-y-3">
                    {parsed.intro.map((p, i) => (
                        <p
                            key={i}
                            className={i === 0 ? "text-base leading-relaxed text-slate-800" : "text-sm leading-relaxed text-slate-700"}
                        >
                            {p}
                        </p>
                    ))}
                </div>
            )}

            {(highlights.length > 0 || usage.length > 0) && (
                <div className="grid gap-5 md:grid-cols-2">
                    {highlights.map((s, i) => (
                        <section key={`h${i}`} className="rounded-2xl bg-emerald-50/70 p-5 ring-1 ring-emerald-100 sm:p-6">
                            {heading(s)}
                            {renderBody(s, "leaf")}
                        </section>
                    ))}
                    {usage.map((s, i) => (
                        <section key={`u${i}`} className="rounded-2xl bg-amber-50/60 p-5 ring-1 ring-amber-100 sm:p-6">
                            {heading(s)}
                            {renderBody(s, "plain")}
                        </section>
                    ))}
                </div>
            )}

            {(side.length > 0 || other.length > 0) && (
                <div className="grid gap-5 md:grid-cols-2">
                    {[...side, ...other].map((s, i) => (
                        <section key={`s${i}`} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                            {heading(s)}
                            {renderBody(s, "plain")}
                        </section>
                    ))}
                </div>
            )}

            {info.map((s, i) => {
                const rows = s.bullets.map(splitKeyValue);
                const allKv = rows.length > 0 && rows.every(Boolean);
                return (
                    <section key={`i${i}`} className="max-w-3xl rounded-2xl border border-slate-100 bg-slate-50/60 p-4 md:p-5">
                        {heading(s)}
                        {allKv ? (
                            <dl className="divide-y divide-slate-100">
                                {(rows as [string, string][]).map(([k, v]) => (
                                    <div key={k} className="grid grid-cols-[minmax(7rem,35%)_1fr] gap-4 py-2.5 text-sm">
                                        <dt className="text-slate-500">{k}</dt>
                                        <dd className="font-medium text-slate-900">{v}</dd>
                                    </div>
                                ))}
                            </dl>
                        ) : (
                            renderBody(s, "plain")
                        )}
                    </section>
                );
            })}
        </div>
    );
}
