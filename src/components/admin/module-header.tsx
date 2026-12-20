import { Badge } from "@/components/ui/badge";

export function AdminModuleHeader({
  title,
  description,
  badge,
}: {
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 border-b border-border-subtle pb-5 sm:flex-row sm:items-center">
      <div>
        <h2 className="font-heading text-xl font-bold text-text-primary sm:text-2xl">
          {title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary sm:text-sm">
          {description}
        </p>
      </div>
      {badge ? (
        <Badge className="w-fit border border-metallic-gold/40 bg-metallic-gold/10 text-[10px] font-semibold tracking-wider text-light-gold uppercase hover:bg-metallic-gold/10">
          {badge}
        </Badge>
      ) : null}
    </div>
  );
}
