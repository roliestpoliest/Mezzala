"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { ImpactBucket } from "@/lib/score";

const TONES = { 1: "low", 2: "med", 3: "high" } as const;
const LABELS = { 1: "Low", 2: "Medium", 3: "High" } as const;

type Placement = "top" | "bottom";

const OPEN_DELAY = 100;
const CLOSE_DELAY = 150;
const TOUCH_HIDE = 3000;
const BOUNDARY_PAD = 12;

export function ImpactBadge({
  score,
  reason,
  details,
}: {
  score: ImpactBucket;
  reason?: string;
  details?: string;
}) {
  const tooltipText = [reason, details].filter(Boolean).join("\n\n");
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);

  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement>("bottom");
  const [shift, setShift] = useState(0);
  const [maxWidth, setMaxWidth] = useState(280);
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined);

  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const clearTimers = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const requestOpen = () => {
    if (!tooltipText) return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = setTimeout(() => setOpen(true), OPEN_DELAY);
  };

  const requestClose = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") {
      if (touchTimer.current) clearTimeout(touchTimer.current);
      setOpen((v) => !v);
      touchTimer.current = setTimeout(() => setOpen(false), TOUCH_HIDE);
      return;
    }
    requestOpen();
  };

  useEffect(() => {
    if (!open) return;
    const onDocClick = (ev: MouseEvent) => {
      if (!wrapperRef.current?.contains(ev.target as Node)) setOpen(false);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    const root = wrapperRef.current?.closest("[data-data-table]");
    if (!root) return;
    const onDismiss = () => setOpen(false);
    root.addEventListener("data-table:dismiss-tooltips", onDismiss);
    return () => root.removeEventListener("data-table:dismiss-tooltips", onDismiss);
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      if (touchTimer.current) clearTimeout(touchTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    if (!wrapperRef.current || !tooltipRef.current) return;
    const boundary = (wrapperRef.current.closest(
      "[data-tooltip-boundary]",
    ) as HTMLElement | null) ?? null;

    const compute = () => {
      if (!wrapperRef.current || !tooltipRef.current) return;
      const badgeRect = wrapperRef.current.getBoundingClientRect();
      const tipRect = tooltipRef.current.getBoundingClientRect();
      const boundRect = boundary?.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const effLeft = Math.max(BOUNDARY_PAD, boundRect ? boundRect.left + BOUNDARY_PAD : BOUNDARY_PAD);
      const effRight = Math.min(
        vw - BOUNDARY_PAD,
        boundRect ? boundRect.right - BOUNDARY_PAD : vw - BOUNDARY_PAD,
      );
      const effTop = Math.max(BOUNDARY_PAD, boundRect ? boundRect.top + BOUNDARY_PAD : BOUNDARY_PAD);
      const effBottom = Math.min(
        vh - BOUNDARY_PAD,
        boundRect ? boundRect.bottom - BOUNDARY_PAD : vh - BOUNDARY_PAD,
      );

      const spaceBelow = effBottom - badgeRect.bottom;
      const spaceAbove = badgeRect.top - effTop;
      const nextPlacement: Placement =
        spaceBelow >= tipRect.height || spaceBelow >= spaceAbove ? "bottom" : "top";
      setPlacement(nextPlacement);

      const effWidth = Math.max(0, effRight - effLeft);
      const nextMaxW = Math.max(0, Math.min(280, effWidth));
      setMaxWidth(nextMaxW || 280);

      const tipW = Math.min(tipRect.width, nextMaxW || tipRect.width);
      const center = badgeRect.left + badgeRect.width / 2;
      const wantLeft = center - tipW / 2;
      const wantRight = wantLeft + tipW;
      let s = 0;
      if (wantLeft < effLeft) s = effLeft - wantLeft;
      else if (wantRight > effRight) s = effRight - wantRight;
      setShift(s);

      const verticalSpace = nextPlacement === "bottom" ? spaceBelow : spaceAbove;
      const cap = Math.max(0, Math.min(effBottom - effTop, verticalSpace));
      setMaxHeight(cap || undefined);
    };

    const raf = requestAnimationFrame(compute);
    window.addEventListener("scroll", compute, { passive: true });
    window.addEventListener("resize", compute);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(compute);
      if (boundary) observer.observe(boundary);
      observer.observe(document.documentElement);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", compute);
      window.removeEventListener("resize", compute);
      observer?.disconnect();
    };
  }, [tooltipText, open]);

  const placementClass =
    placement === "bottom"
      ? "left-1/2 top-full -translate-x-1/2 mt-2"
      : "left-1/2 bottom-full -translate-x-1/2 mb-2";

  return (
    <span
      ref={wrapperRef}
      className="relative inline-flex"
      onPointerEnter={onPointerEnter}
      onPointerLeave={(e) => {
        if (e.pointerType === "touch") return;
        requestClose();
      }}
      onFocus={requestOpen}
      onBlur={requestClose}
    >
      <Badge
        tone={TONES[score]}
        className="cursor-default"
        aria-describedby={tooltipText ? tooltipId : undefined}
      >
        <span className="size-1.5 rounded-full" style={{ backgroundColor: "currentColor" }} />
        {LABELS[score]}
      </Badge>
      {tooltipText ? (
        <span
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          className={`pointer-events-none absolute z-40 w-max border border-ink bg-white px-3 py-2 text-left text-[11px] font-medium normal-case tracking-normal text-ink shadow-lg transition-opacity overflow-y-auto ${placementClass} ${
            open ? "opacity-100" : "opacity-0"
          }`}
          style={{
            transform: `translateX(calc(-50% + ${shift}px))`,
            maxWidth: `${maxWidth}px`,
            maxHeight: maxHeight ? `${maxHeight}px` : undefined,
          }}
        >
          <span className="block whitespace-pre-line">{tooltipText}</span>
        </span>
      ) : null}
    </span>
  );
}
