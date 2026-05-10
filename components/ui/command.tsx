"use client";

import { Command as CommandPrimitive } from "cmdk";
import { cn } from "@/lib/utils";

export const Command = ({
  className,
  ...rest
}: React.ComponentPropsWithoutRef<typeof CommandPrimitive>) => (
  <CommandPrimitive className={cn("flex flex-col", className)} {...rest} />
);

export const CommandInput = ({
  className,
  ...rest
}: React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>) => (
  <div className="border-b border-rule px-4 py-3">
    <CommandPrimitive.Input
      className={cn(
        "w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted",
        className,
      )}
      {...rest}
    />
  </div>
);

export const CommandList = ({
  className,
  ...rest
}: React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>) => (
  <CommandPrimitive.List className={cn("max-h-72 overflow-y-auto p-2", className)} {...rest} />
);

export const CommandEmpty = ({
  className,
  ...rest
}: React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>) => (
  <CommandPrimitive.Empty
    className={cn("p-4 text-center text-sm text-muted", className)}
    {...rest}
  />
);

export const CommandGroup = ({
  className,
  ...rest
}: React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>) => (
  <CommandPrimitive.Group
    className={cn(
      "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted",
      className,
    )}
    {...rest}
  />
);

export const CommandItem = ({
  className,
  ...rest
}: React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>) => (
  <CommandPrimitive.Item
    className={cn(
      "flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm text-ink outline-none",
      "data-[selected=true]:bg-ink data-[selected=true]:text-white",
      className,
    )}
    {...rest}
  />
);
