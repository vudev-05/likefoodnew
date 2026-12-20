import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getServerLanguage, tr } from "@/lib/i18n/server";

export async function GET() {
    const lang = await getServerLanguage();
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: tr(lang, "Vui lòng đăng nhập", "Unauthorized") }, { status: 401 });
        }

        const transactions = await prisma.transaction.findMany({
            where: {
                userId: session.user.id
            },
            orderBy: {
                createdAt: "desc"
            },
            take: 10
        });

        return NextResponse.json({ transactions });
    } catch (error) {
        return NextResponse.json({ error: tr(lang, "Không thể tải lịch sử giao dịch", "Failed to fetch transactions") }, { status: 500 });
    }
}
