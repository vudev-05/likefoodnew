/**
 * LIKEFOOD - User Referral Milestones API
 * GET /api/user/referrals/milestones
 */

import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { getMilestoneProgress } from "@/lib/referral/milestone.service";
import { getServerLanguage, tr } from "@/lib/i18n/server";

export async function GET() {
  const lang = await getServerLanguage();
  try {
    const session = await requireAuth();
    if (session instanceof NextResponse) return session;

    const milestones = await getMilestoneProgress(Number(session.user.id));
    return NextResponse.json({ milestones });
  } catch {
    return NextResponse.json({ error: tr(lang, "Lỗi máy chủ", "Internal server error") }, { status: 500 });
  }
}
