import { cn } from "@/lib/utils";
import logo from "@/assets/logo-full.png";

export function Logo({
  variant = "mark",
  className,
}: {
  variant?: "mark" | "full";
  className?: string;
}) {
  return (
    <img className={cn("logo", `logo-${variant}`, className)} src={logo} alt="Claim Checker" width="416" height="208" />
  );
}
