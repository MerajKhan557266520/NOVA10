import React from 'react';
import { AppState } from '../types';

interface HoloAvatarProps {
  state: AppState;
  audioLevel: number;
}

const HoloAvatar: React.FC<HoloAvatarProps> = ({ state, audioLevel }) => {
  const isSpeaking = state === AppState.SPEAKING;
  
  // Smooth out audio level for visual scaling to prevent jitter
  // Base scale is 1.0, max scale is ~1.1 for subtle breathing/speaking
  const smoothScale = 1 + (audioLevel / 500); 
  const glowOpacity = 0.5 + (audioLevel / 255); // 0.5 to 1.5

  // Cyber-Chic Palette
  const primaryColor = "#ec4899"; // Pink-500
  const secondaryColor = "#06b6d4"; // Cyan-500
  const accentColor = "#8b5cf6"; // Violet-500

  return (
    <div className="relative flex justify-center items-center w-full h-[70vh] overflow-hidden">
      
      {/* 1. ATMOSPHERIC GLOW (The Aura) */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[80px] transition-all duration-700 ease-in-out"
        style={{ 
            background: `radial-gradient(circle, ${primaryColor}20 0%, transparent 70%)`,
            transform: `translate(-50%, -50%) scale(${smoothScale})`,
            opacity: isSpeaking ? 0.8 : 0.4
        }}
      ></div>

      {/* 2. THE MUSE SILHOUETTE (High Fidelity SVG) */}
      <div className="relative z-10 transition-all duration-700 ease-in-out transform"
           style={{ transform: `scale(${smoothScale})` }}>
        <svg 
            width="300" 
            height="550" 
            viewBox="0 0 200 400" 
            className="drop-shadow-[0_0_20px_rgba(236,72,153,0.6)]"
            style={{ overflow: 'visible' }}
        >
            <defs>
                <linearGradient id="cyberGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f472b6" /> {/* Light Pink */}
                    <stop offset="50%" stopColor="#d8b4fe" /> {/* Lavender */}
                    <stop offset="100%" stopColor="#22d3ee" /> {/* Cyan */}
                </linearGradient>
                
                <filter id="hologramGlow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
                
                {/* Scanline Pattern */}
                <pattern id="scanlines" x="0" y="0" width="200" height="4" patternUnits="userSpaceOnUse">
                    <rect x="0" y="0" width="200" height="2" fill="rgba(0,0,0,0.1)" />
                </pattern>
            </defs>

            {/* A. HAIR / HEAD AURA (Floating & Ethereal) */}
            <path 
                d="M100 40 
                   C 140 40, 160 70, 160 100 
                   C 160 150, 140 180, 100 180 
                   C 60 180, 40 150, 40 100 
                   C 40 70, 60 40, 100 40" 
                fill="none" 
                stroke="url(#cyberGradient)" 
                strokeWidth="1.5"
                opacity="0.6"
                className="animate-[pulse_4s_ease-in-out_infinite]"
            />

            {/* B. FEMININE SILHOUETTE (Abstract Beauty) */}
            <path 
                d="M 100 70
                   Q 120 70, 130 90
                   Q 130 110, 115 125  /* Cheek/Chin */
                   Q 100 135, 85 125
                   Q 70 110, 70 90
                   Q 80 70, 100 70 Z"
                fill="url(#cyberGradient)"
                filter="url(#hologramGlow)"
                opacity={glowOpacity}
            />
            
            {/* C. NECK & SHOULDERS (Elegant Curve) */}
            <path 
                d="M 85 125 Q 100 140, 115 125
                   M 115 125 Q 140 130, 150 150
                   M 85 125 Q 60 130, 50 150"
                fill="none"
                stroke="url(#cyberGradient)"
                strokeWidth="2"
                strokeLinecap="round"
            />

            {/* D. BODY FORM (Hourglass - Stylized) */}
            <path 
                d="M 50 150 
                   C 45 190, 60 220, 100 220 
                   C 140 220, 155 190, 150 150" 
                fill="url(#cyberGradient)" 
                opacity="0.2"
            />
            
            {/* E. TORSO / HIPS (Flowing Lines) */}
            <path 
                d="M 100 220 
                   C 60 260, 50 320, 70 380
                   M 100 220 
                   C 140 260, 150 320, 130 380"
                fill="none"
                stroke="url(#cyberGradient)"
                strokeWidth="1.5"
                className="animate-[pulse_5s_ease-in-out_infinite]"
                opacity="0.5"
            />

            {/* F. CORE HEARTBEAT (The Source) */}
            <circle cx="100" cy="160" r={isSpeaking ? 5 : 3} fill="#fff" filter="url(#hologramGlow)">
                <animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite" />
            </circle>

            {/* G. HOLOGRAPHIC SCANLINES OVERLAY */}
            <rect x="40" y="40" width="120" height="340" fill="url(#scanlines)" opacity="0.3" pointerEvents="none" />

        </svg>

        {/* 3. PARTICLES (Sparkles when speaking) */}
        {isSpeaking && (
            <>
                <div className="absolute top-1/4 left-0 w-1 h-1 bg-white blur-[1px] animate-ping"></div>
                <div className="absolute bottom-1/3 right-0 w-1 h-1 bg-cyan-300 blur-[1px] animate-ping delay-100"></div>
                <div className="absolute top-1/2 right-[-20px] w-1 h-1 bg-pink-400 blur-[1px] animate-ping delay-300"></div>
            </>
        )}
      </div>

      {/* 4. BASE PLATFORM (Hologram Projector Look) */}
      <div className="absolute bottom-10 w-48 h-12 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-pink-500/20 via-transparent to-transparent blur-md"></div>

    </div>
  );
};

export default HoloAvatar;