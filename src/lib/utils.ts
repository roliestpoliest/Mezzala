import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isPlaceholder(team: string): boolean {
  return (
    team.startsWith("Winner") ||
    team.startsWith("Runner-up") ||
    team.startsWith("3rd Best") ||
    team.startsWith("Loser")
  );
}
