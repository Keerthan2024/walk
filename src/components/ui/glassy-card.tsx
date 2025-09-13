import { cn } from "@/lib/utils";

type GlassyCardProps = React.HTMLAttributes<HTMLDivElement>;

export function GlassyCard({ className, children, ...props }: GlassyCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-white/10 bg-card/5 backdrop-blur-lg shadow-2xl shadow-black/20 transition-all duration-300 hover:border-white/20",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
