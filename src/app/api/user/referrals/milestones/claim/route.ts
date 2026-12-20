/**
 * LIKEFOOD - User Referral Milestone Claim API
 * POST /api/user/referrals/milestones/claim
 */

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { claimMilestoneReward } from "@/lib/referral/milestone.service";
import { getRequestLanguage, tr } from "@/lib/i18n/server";

export async function POST(req: NextRequest) {
  const lang = getRequestLanguage(req);
  try {
    const session = await requireAuth();
    if (session instanceof NextResponse) return session;

    const body = await req.json().catch(() => ({}));
    const milestoneId = Number(body?.milestoneId);

    if (!Number.isInteger(milestoneId) || milestoneId <= 0) {
      return NextResponse.json({ error: tr(lang, "milestoneId không hợp lệ.", "Invalid milestoneId.") }, { status: 400 });
    }

    const result = await claimMilestoneReward(Number(session.user.id), milestoneId);

    if (result.alreadyClaimed) {
      return NextResponse.json(
        {
          success: true,
          message: tr(lang, "Mốc thưởng này đã được nhận trước đó.", "This reward has already been claimed."),
          ...result,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      success: true,
      message: tr(lang, "Nhận thưởng thành công.", "Reward claimed successfully."),
      ...result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : tr(lang, "Không thể nhận thưởng.", "Could not claim the reward.");
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
