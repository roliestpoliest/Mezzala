"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

function getCollisionPadding(): number {
  if (typeof window === "undefined") return 12;
  if (window.innerWidth >= 1024) return 24;
  if (window.innerWidth >= 640) return 16;
  return 12;
}

function usePopoverCollisionPadding() {
  const [collisionPadding, setCollisionPadding] = useState(getCollisionPadding);

  useEffect(() => {
    function update() {
      setCollisionPadding(getCollisionPadding());
    }
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return collisionPadding;
}

export function PopoverContent({
  className,
  align = "start",
  sideOffset = 8,
  ...rest
}: React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>) {
  const collisionPadding = usePopoverCollisionPadding();

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          "z-50 w-[min(320px,calc(100vw-1rem))] max-h-[calc(100vh-1rem)] overflow-y-auto border border-ink bg-white shadow-xl outline-none",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0",
          className,
        )}
        {...rest}
      />
    </PopoverPrimitive.Portal>
  );
}
