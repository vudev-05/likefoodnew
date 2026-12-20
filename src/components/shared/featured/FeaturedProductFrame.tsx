"use client";

/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Copyright (c) 2026 LIKEFOOD Team
 * Licensed under the MIT License
 * https://github.com/tranquocvu-3011/likefood
 */

interface FeaturedProductFrameProps {
    children: React.ReactNode;
    isCenter?: boolean;
}

export default function FeaturedProductFrame({ children, isCenter = false }: FeaturedProductFrameProps) {
    return (
        <div
            className="relative w-full aspect-square flex items-center justify-center group overflow-hidden"
            data-center={isCenter}
            style={{ borderRadius: '1.5rem' }}
        >
            {/* Outer Frame - Decorative Border */}
            <div
                className="absolute inset-0 rounded-2xl border-4"
                style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(245, 158, 11, 0.1), rgba(16, 185, 129, 0.1))',
                    borderImage: 'linear-gradient(135deg, rgba(16, 185, 129, 0.4), rgba(245, 158, 11, 0.4), rgba(16, 185, 129, 0.4)) 1',
                    borderRadius: '1.5rem',
                    borderColor: 'rgba(16, 185, 129, 0.3)'
                }}
            />

            {/* Multiple Glow Layers - Optimized Blurs */}
            <div
                className="absolute inset-0 bg-gradient-to-br from-primary/20 via-amber-500/15 to-primary/20 rounded-2xl blur-2xl opacity-40"
            />

            <div
                className="absolute inset-0 bg-primary/10 rounded-2xl blur-xl opacity-40"
            />

            {/* Border Glow */}
            <div
                className="absolute inset-0 rounded-2xl border-4 border-white/90 shadow-xl"
                style={{ borderRadius: '1.5rem' }}
            />

            {/* Inner Shadow Frame */}
            <div
                className="absolute inset-2 rounded-2xl pointer-events-none"
                style={{
                    borderRadius: '1.5rem',
                    boxShadow: 'inset 0 4px 20px rgba(0, 0, 0, 0.2), inset 0 -4px 20px rgba(255, 255, 255, 0.4)'
                }}
            />

            {children}
        </div>
    );
}
