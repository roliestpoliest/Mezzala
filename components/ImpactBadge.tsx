'use client';

import { useState, useRef, useEffect } from 'react';
import { Badge } from "@/components/ui/badge";
import type { ImpactBucket } from "@/lib/score";

const TONES = { 1: "low", 2: "med", 3: "high" } as const;
const LABELS = { 1: "Low", 2: "Medium", 3: "High" } as const;

type TooltipPlacement = 'top' | 'bottom';

export function ImpactBadge({
  score,
  reason,
  details,
}: {
  score: ImpactBucket;
  reason?: string;
  details?: string;
}) {
  const tooltip = [reason, details].filter(Boolean).join("\n\n");
  const badgeRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const boundaryRef = useRef<HTMLElement | null>(null);
  const [placement, setPlacement] = useState<TooltipPlacement>('bottom');
  const [horizontalShift, setHorizontalShift] = useState(0);
  const [maxTooltipWidth, setMaxTooltipWidth] = useState(280);
  const [maxTooltipHeight, setMaxTooltipHeight] = useState<number | undefined>(undefined);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const hideTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const handleBadgeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsTooltipVisible(true);
    
    // Clear existing timeout
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    
    // Auto-hide after 3 seconds on mobile/touch
    hideTimeoutRef.current = setTimeout(() => {
      setIsTooltipVisible(false);
    }, 3000);
  };

  const handleDocumentClick = () => {
    setIsTooltipVisible(false);
  };

  useEffect(() => {
    if (isTooltipVisible) {
      document.addEventListener('click', handleDocumentClick);
      return () => {
        document.removeEventListener('click', handleDocumentClick);
      };
    }
  }, [isTooltipVisible]);

  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!badgeRef.current || !tooltipRef.current) return;
    boundaryRef.current = badgeRef.current.closest('[data-tooltip-boundary]') as HTMLElement | null;

    const calculatePlacement = () => {
      // Guard against null refs in test environments
      if (!badgeRef.current || !tooltipRef.current) return;
      
      const badgeRect = badgeRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const boundaryRect = boundaryRef.current?.getBoundingClientRect();

      const padding = 8;
      const boundaryPadding = 12;
      const space = {
        top: boundaryRect ? badgeRect.top - boundaryRect.top - boundaryPadding : badgeRect.top - 16,
        bottom: boundaryRect
          ? boundaryRect.bottom - badgeRect.bottom - boundaryPadding
          : window.innerHeight - badgeRect.bottom - 16,
      };

      // Only use vertical placement to avoid horizontal scroll
      const newPlacement = space.bottom >= tooltipRect.height + padding || space.bottom >= space.top ? 'bottom' : 'top';
      setPlacement(newPlacement);

      // Clamp the tooltip frame inside the table boundary.
      const badgeCenter = badgeRect.left + badgeRect.width / 2;
      const boundaryLeft = boundaryRect?.left ?? 0;
      const boundaryRight = boundaryRect?.right ?? window.innerWidth;
      const boundaryWidth = Math.max(0, boundaryRight - boundaryLeft);
      const nextMaxWidth = Math.max(0, Math.min(280, boundaryWidth - boundaryPadding * 2));
      setMaxTooltipWidth(nextMaxWidth || 280);

      const tooltipWidth = Math.min(tooltipRect.width, nextMaxWidth || tooltipRect.width);
      const tooltipLeft = badgeCenter - tooltipWidth / 2;
      const tooltipRight = tooltipLeft + tooltipWidth;

      let shift = 0;
      if (tooltipLeft < boundaryLeft + boundaryPadding) {
        shift = boundaryLeft + boundaryPadding - tooltipLeft;
      } else if (tooltipRight > boundaryRight - boundaryPadding) {
        shift = boundaryRight - boundaryPadding - tooltipRight;
      }
      setHorizontalShift(shift);

      const nextMaxHeight = Math.max(
        0,
        Math.min(
          window.innerHeight - 32,
          boundaryRect ? boundaryRect.height - boundaryPadding * 2 : window.innerHeight - 32,
          newPlacement === 'bottom' ? space.bottom : space.top,
        ),
      );
      setMaxTooltipHeight(nextMaxHeight || undefined);
    };

    // Calculate placement on mount and when window resizes/scrolls
    setTimeout(calculatePlacement, 0);
    window.addEventListener('scroll', calculatePlacement, { passive: true });
    window.addEventListener('resize', calculatePlacement);

    return () => {
      window.removeEventListener('scroll', calculatePlacement);
      window.removeEventListener('resize', calculatePlacement);
    };
  }, [tooltip]);

  const placementClasses: Record<TooltipPlacement, string> = {
    top: 'left-1/2 bottom-full -translate-x-1/2 mb-2',
    bottom: 'left-1/2 top-full -translate-x-1/2 mt-2',
  };

  return (
    <span className="group relative inline-flex" ref={badgeRef}>
      <Badge tone={TONES[score]} onClick={handleBadgeClick} className="cursor-pointer">
        <span
          className="size-1.5 rounded-full bg-current"
          style={{ backgroundColor: "currentColor" }}
        />
        {LABELS[score]}
      </Badge>
      {tooltip ? (
        <span
          ref={tooltipRef}
          role="tooltip"
          className={`pointer-events-none absolute z-40 w-max rounded border border-ink bg-white px-3 py-2 text-left text-[11px] font-medium normal-case tracking-normal text-ink shadow-lg transition-opacity overflow-y-auto ${placementClasses[placement]} ${
            isTooltipVisible ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
          }`}
          style={{
            transform: `translateX(calc(-50% + ${horizontalShift}px))`,
            maxWidth: `${maxTooltipWidth}px`,
            maxHeight: maxTooltipHeight ? `${maxTooltipHeight}px` : undefined,
          }}
        >
          <span className="block whitespace-pre-line">{tooltip}</span>
        </span>
      ) : null}
    </span>
  );
}
