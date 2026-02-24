import { cn } from "../../lib/utils";
import logoUCE from "../../assets/logo-uce.png";

export default function Logo({ className, showText = true }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <img
        src={logoUCE}
        alt="Universidad Central del Ecuador"
        className="h-10 w-10 object-contain"
      />

      {showText && (
        <span className="font-headline text-lg tracking-wider text-primary-foreground">
          TesisRutas
        </span>
      )}
    </div>
  );
}