import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold uppercase tracking-wide",
  {
    variants: {
      tone: {
        low: "bg-[#E9F4EB] text-impact-low",
        med: "bg-[#FFF2DD] text-impact-med",
        high: "bg-[#FEEEEE] text-impact-high",
        muted: "bg-rule text-muted",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>;

export function Badge({ className, tone, ...rest }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...rest} />;
}
