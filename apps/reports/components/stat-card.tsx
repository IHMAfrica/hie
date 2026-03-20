import { cn } from "@workspace/ui/lib/utils";
import { type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  highlight?: boolean;
  className?: string;
}

export function StatCard({ label, value, icon: Icon, description, highlight, className }: StatCardProps) {
  return (
    <div className={cn(
      "rounded-xl border border-border bg-card p-5 flex flex-col gap-3",
      highlight && "border-primary/40 bg-primary/5",
      className
    )}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{label}</span>
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg",
          highlight ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
        )}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="font-mono text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
