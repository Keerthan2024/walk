"use client";

import { cn } from "@/lib/utils";

interface PoseSkeletonProps {
  isWalking: boolean;
}

export function PoseSkeleton({ isWalking }: PoseSkeletonProps) {
  const lineStyle = "stroke-foreground transition-colors duration-500";
  const jointStyle = "fill-primary transition-colors duration-500 drop-shadow-[0_0_5px_hsl(var(--primary))]";

  return (
    <svg
      viewBox="0 0 100 150"
      className={cn(
        "h-full w-auto transition-opacity duration-500",
        isWalking ? "opacity-100" : "opacity-40"
      )}
    >
      <style>
        {`
        @keyframes walk-right-arm { 0%, 100% { transform: rotate(20deg); } 50% { transform: rotate(-20deg); } }
        @keyframes walk-left-arm { 0%, 100% { transform: rotate(-20deg); } 50% { transform: rotate(20deg); } }
        @keyframes walk-right-leg { 0%, 100% { transform: rotate(-30deg); } 50% { transform: rotate(30deg); } }
        @keyframes walk-left-leg { 0%, 100% { transform: rotate(30deg); } 50% { transform: rotate(-30deg); } }
        `}
      </style>
      
      <g className={cn(!isWalking && "opacity-50")}>
        {/* Torso */}
        <line x1="50" y1="30" x2="50" y2="90" className={lineStyle} strokeWidth="3" />
        
        {/* Head */}
        <circle cx="50" cy="20" r="10" className={jointStyle} />
        
        {/* Arms */}
        <g style={{ transformOrigin: "50px 40px", animation: isWalking ? "walk-right-arm 2s ease-in-out infinite" : "none" }}>
          <line x1="50" y1="40" x2="70" y2="70" className={lineStyle} strokeWidth="3" />
          <circle cx="50" cy="40" r="5" className={jointStyle} />
          <circle cx="70" cy="70" r="5" className={jointStyle} />
        </g>
        <g style={{ transformOrigin: "50px 40px", animation: isWalking ? "walk-left-arm 2s ease-in-out infinite" : "none" }}>
          <line x1="50" y1="40" x2="30" y2="70" className={lineStyle} strokeWidth="3" />
          <circle cx="30" cy="70" r="5" className={jointStyle} />
        </g>

        {/* Legs */}
        <g style={{ transformOrigin: "50px 90px", animation: isWalking ? "walk-right-leg 2s ease-in-out infinite" : "none" }}>
          <line x1="50" y1="90" x2="65" y2="125" className={lineStyle} strokeWidth="3" />
          <circle cx="50" cy="90" r="5" className={jointStyle} />
          <circle cx="65" cy="125" r="5" className={jointStyle} />
        </g>
        <g style={{ transformOrigin: "50px 90px", animation: isWalking ? "walk-left-leg 2s ease-in-out infinite" : "none" }}>
          <line x1="50" y1="90" x2="35" y2="125" className={lineStyle} strokeWidth="3" />
          <circle cx="35" cy="125" r="5" className={jointStyle} />
        </g>
      </g>
    </svg>
  );
}
