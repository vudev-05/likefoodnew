/**
 * LIKEFOOD - Batch customer scoring + automatic product-interest emails.
 * Call from any scheduler with `Authorization: Bearer <CRON_SECRET>`, or as an admin.
 * `?dryRun=1` computes scores and reports which emails would go out, sending nothing.
 * The app also runs this job by itself (see src/instrumentation.ts).
 */

import { isAdminRole } from "@/lib/roles";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { rescoreAllUsers } from "@/lib/ai/lead-scoring";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

async function authorized(req: NextRequest): Promise<boolean> {
    const secret = process.env.CRON_SECRET;
    const header = req.headers.get("authorization") || "";
    if (secret && header === `Bearer ${secret}`) return true;
    const session = await getServerSession(authOptions);
    const role = session?.user?.role;
    return isAdminRole(role);
}

async function run(req: NextRequest) {
    if (!(await authorized(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const dryRun = ["1", "true"].includes(req.nextUrl.searchParams.get("dryRun") || "");
    try {
        const result = await rescoreAllUsers({ dryRun });
        logger.info("[CRON] ai-scoring finished", { ...result, dryRun });
        return NextResponse.json({ success: true, dryRun, ...result });
    } catch (error) {
        logger.error("[CRON] ai-scoring failed", error as Error);
        return NextResponse.json({ success: false, error: "Scoring failed" }, { status: 500 });
    }
}

export const GET = run;
export const POST = run;
