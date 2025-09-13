import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "@/components/ui/button";

export function GlowingButton({
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <Button
      size="lg"
      className={cn(
        "relative inline-flex overflow-hidden rounded-full p-px text-base font-bold",
        "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:ring-offset-background",
        "disabled:opacity-70",
        className
      )}
      {...props}
    >
      <span className="absolute inset-[-1000%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,hsl(var(--accent))_0%,hsl(var(--primary))_50%,hsl(var(--accent))_100%)]" />
      <span className="inline-flex h-full w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-background px-8 py-4 text-foreground backdrop-blur-3xl transition-colors hover:bg-background/80">
        {children}
      </span>
    </Button>
  );
}
