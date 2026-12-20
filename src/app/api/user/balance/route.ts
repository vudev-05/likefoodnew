import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getServerLanguage, tr } from "@/lib/i18n/server";

export async function GET() {
    const lang = await getServerLanguage();
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: tr(lang, "Vui lòng đăng nhập", "Unauthorized") }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: Number(session.user.id) },
            select: { balance: true }
        });

        return NextResponse.json({ balance: Number(user?.balance || 0) });
    } catch (error) {
        return NextResponse.json({ error: tr(lang, "Không thể tải số dư", "Failed to fetch balance") }, { status: 500 });
    }
}
