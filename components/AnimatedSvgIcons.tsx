"use client";

import React from "react";

/**
 * Animated Local SEO Radar SVG
 */
export function AnimatedLocalSeoRadarSVG({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 200 200" fill="none" className="w-full h-full drop-shadow-[0_0_18px_rgba(14,165,233,0.4)]">
        <circle cx="100" cy="100" r="90" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="6 6" className="animate-[spin_20s_linear_infinite] opacity-40" />
        <circle cx="100" cy="100" r="70" stroke="#38bdf8" strokeWidth="1.5" className="animate-[ping_3s_ease-in-out_infinite] opacity-30" />
        <circle cx="100" cy="100" r="50" stroke="#7dd3fc" strokeWidth="1" />
        <circle cx="100" cy="100" r="25" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="3 3" />

        <line x1="10" y1="100" x2="190" y2="100" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4 4" className="opacity-50" />
        <line x1="100" y1="10" x2="100" y2="190" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4 4" className="opacity-50" />

        <g className="animate-[spin_4s_linear_infinite] origin-[100px_100px]">
          <path d="M100 100 L180 60 A90 90 0 0 0 100 10 Z" fill="url(#radar-gradient)" className="opacity-60" />
          <line x1="100" y1="100" x2="180" y2="60" stroke="#0ea5e9" strokeWidth="2.5" />
        </g>

        <g className="animate-[bounce_2s_infinite]">
          <path d="M100 65 C88 65 78 75 78 87 C78 105 100 125 100 125 C100 125 122 105 122 87 C122 75 112 65 100 65 Z" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="100" cy="85" r="8" fill="#ffffff" />
          <circle cx="100" cy="85" r="4" fill="#0369a1" />
        </g>

        <circle cx="140" cy="80" r="4" fill="#38bdf8" className="animate-[pulse_1.5s_infinite]" />
        <circle cx="65" cy="130" r="5" fill="#0284c7" className="animate-[pulse_2s_infinite]" />
        <circle cx="130" cy="140" r="3" fill="#0ea5e9" className="animate-[pulse_1.8s_infinite]" />

        <defs>
          <radialGradient id="radar-gradient" cx="0%" cy="0%" r="100%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}

/**
 * Animated Code Lab & Terminal SVG
 */
export function AnimatedCodeLabSVG({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 200 200" fill="none" className="w-full h-full drop-shadow-[0_0_20px_rgba(56,189,248,0.35)]">
        <rect x="20" y="30" width="160" height="130" rx="16" fill="#0f172a" stroke="#0ea5e9" strokeWidth="2" />
        <path d="M20 54 L180 54" stroke="#1e293b" strokeWidth="2" />

        <circle cx="36" cy="42" r="4" fill="#ef4444" />
        <circle cx="48" cy="42" r="4" fill="#f59e0b" />
        <circle cx="60" cy="42" r="4" fill="#10b981" />
        <text x="135" y="45" fill="#94a3b8" fontSize="10" fontFamily="monospace" fontWeight="bold">SEO</text>

        <path d="M35 75 L65 75" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" className="animate-[pulse_1.5s_infinite]" />
        <path d="M72 75 L145 75" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />

        <path d="M45 95 L85 95" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <path d="M92 95 L160 95" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" className="animate-[pulse_2s_infinite]" />

        <path d="M45 115 L70 115" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" />
        <path d="M78 115 L120 115" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />

        <path d="M35 135 L80 135" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <rect x="85" y="128" width="8" height="12" fill="#0ea5e9" className="animate-[ping_1s_infinite]" />

        <g className="animate-[spin_12s_linear_infinite] origin-[160px_150px]">
          <circle cx="160" cy="150" r="24" fill="#0ea5e9" opacity="0.9" />
          <path d="M160 122 V178 M132 150 H188 M140 130 L180 170 M140 170 L180 130" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          <circle cx="160" cy="150" r="10" fill="#0f172a" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Animated Rocket & Performance Speedometer SVG
 */
export function AnimatedRocketSpeedSVG({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 200 200" fill="none" className="w-full h-full drop-shadow-[0_0_20px_rgba(14,165,233,0.4)]">
        <path d="M30 140 A80 80 0 1 1 170 140" fill="none" stroke="#e2e8f0" strokeWidth="12" strokeLinecap="round" />
        <path d="M30 140 A80 80 0 1 1 170 140" fill="none" stroke="#0ea5e9" strokeWidth="12" strokeLinecap="round" strokeDasharray="360" strokeDashoffset="70" className="animate-[pulse_2.5s_infinite]" />

        <g className="origin-[100px_140px] animate-[spin_4s_ease-in-out_infinite_alternate]">
          <line x1="100" y1="140" x2="150" y2="90" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
          <circle cx="100" cy="140" r="8" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
        </g>
        <text x="82" y="165" fill="#0ea5e9" fontSize="14" fontWeight="bold" fontFamily="sans-serif">100/100</text>

        <g className="animate-[bounce_1.5s_ease-in-out_infinite] origin-center">
          <path d="M100 20 Q120 50 120 90 L80 90 Q80 50 100 20 Z" fill="#ffffff" stroke="#0ea5e9" strokeWidth="3" />
          <path d="M80 70 L65 95 L80 90 Z" fill="#0ea5e9" />
          <path d="M120 70 L135 95 L120 90 Z" fill="#0ea5e9" />
          <circle cx="100" cy="55" r="9" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
          <path d="M90 90 Q100 120 100 125 Q100 120 110 90 Z" fill="#f59e0b" className="animate-[pulse_0.6s_infinite]" />
          <path d="M95 90 Q100 110 100 115 Q100 110 105 90 Z" fill="#ef4444" className="animate-[pulse_0.4s_infinite]" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Animated Cyber Security & Shield SVG
 */
export function AnimatedCyberShieldSVG({ className = "w-24 h-24" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 200 200" fill="none" className="w-full h-full drop-shadow-[0_0_20px_rgba(14,165,233,0.35)]">
        <circle cx="100" cy="100" r="85" stroke="#38bdf8" strokeWidth="2" strokeDasharray="12 12" className="animate-[spin_16s_linear_infinite]" />

        <path d="M100 25 L160 50 V100 C160 145 100 175 100 175 C100 175 40 145 40 100 V50 L100 25 Z" fill="#ffffff" stroke="#0ea5e9" strokeWidth="4" />
        <path d="M100 35 L148 56 V100 C148 136 100 160 100 160 C100 160 52 136 52 100 V56 L100 35 Z" fill="#f0f7fa" />

        <path d="M75 100 L93 118 L130 75" fill="none" stroke="#0ea5e9" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="animate-[pulse_1.8s_infinite]" />

        <circle cx="140" cy="40" r="4" fill="#38bdf8" className="animate-[ping_2s_infinite]" />
        <circle cx="45" cy="150" r="3" fill="#0ea5e9" className="animate-[ping_2.5s_infinite]" />
      </svg>
    </div>
  );
}
