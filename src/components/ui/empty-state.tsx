/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * EmptyState — Reusable empty state pattern
 * Sử dụng khi danh sách trống, giỏ hàng trống, không có kết quả
 */

import { cn } from "@/lib/utils";
import { LucideIcon, PackageOpen } from "lucide-react";

interface EmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description?: string;
    action?: React.ReactNode;
    className?: string;
}

export default function EmptyState({
    icon: Icon = PackageOpen,
    title,
    description,
    action,
    className,
}: EmptyStateProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center text-center py-10 px-6 bg-white border border-slate-100 rounded-2xl shadow-sm", className)}>
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
                <Icon className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
                {title}
            </h3>
            {description && (
                <p className="text-sm text-slate-500 max-w-sm mb-5">
                    {description}
                </p>
            )}
            {action}
        </div>
    );
}
