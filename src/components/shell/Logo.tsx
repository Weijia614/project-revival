import { cn } from "@/lib/utils";
import logo from "@/assets/logo-full.png";
import logoWhite from "@/assets/logo-full-white.png";

export function Logo({
  variant = "mark",
  className,
}: {
  variant?: "mark" | "full";
  className?: string;
}) {
  const classes = cn("logo", `logo-${variant}`, className);
  return (
    <>
      <img className={cn(classes, "logo-light")} src={logo} alt="Claim Checker" width="416" height="208" />
      <img className={cn(classes, "logo-dark")} src={logoWhite} alt="Claim Checker" width="416" height="208" />
    </>
  );
}
