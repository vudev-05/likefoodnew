/**
 * LIKEFOOD - Server start hook (Next.js instrumentation).
 * Runs the customer-scoring job on an interval inside the Node.js server so the
 * "score reaches 100 → product email" rule works without an external cron.
 * Set AI_SCORING_INTERVAL_MINUTES=0 to disable (e.g. when an external cron calls
 * /api/cron/ai-scoring instead). Default: every 60 minutes, first run 2 minutes after start.
 */

export async function register() {
    if (process.env.NEXT_RUNTIME !== "nodejs") return;

    const minutes = Number.parseInt(process.env.AI_SCORING_INTERVAL_MINUTES ?? "60", 10);
    if (!Number.isFinite(minutes) || minutes <= 0) return;

    const g = globalThis as unknown as { __likefoodScoringTimer?: ReturnType<typeof setInterval> };
    if (g.__likefoodScoringTimer) return; // dev hot reload: keep one timer

    const runJob = async () => {
        try {
            const { rescoreAllUsers } = await import("@/lib/ai/lead-scoring");
            const { logger } = await import("@/lib/logger");
            const result = await rescoreAllUsers();
            logger.info("[SCHEDULER] ai-scoring finished", result);
        } catch (error) {
            console.error("[SCHEDULER] ai-scoring failed", error);
        }
    };

    g.__likefoodScoringTimer = setInterval(runJob, minutes * 60_000);
    setTimeout(runJob, 120_000);
}
