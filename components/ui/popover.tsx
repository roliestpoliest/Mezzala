"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

function usePopoverCollisionPadding() {
  const [collisionPadding, setCollisionPadding] = useState(12);

  useEffect(() => {
    function updateCollisionPadding() {
      const width = window.innerWidth;

      if (width >= 1024) {
        setCollisionPadding(24);
        return;
      }

      if (width >= 640) {
        setCollisionPadding(16);
        return;
      }

      setCollisionPadding(12);
    }

    updateCollisionPadding();
    window.addEventListener("resize", updateCollisionPadding);

    return () => window.removeEventListener("resize", updateCollisionPadding);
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
