import * as React from "react";
import { cn } from "@/lib/utils";

export function MfLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 42 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="MF monogram"
      className={cn("h-6 w-auto text-foreground", className)}
    >
      {/* Interlocking geometric M + F mark */}
      <path
        d="M2 24V2H7.2L13.5 13.6L19.8 2H25V24H20.4V10.6L15 20.4H12L6.6 10.6V24H2Z"
        fill="currentColor"
      />
      <path
        d="M27.5 24V2H40.5V6.2H32.1V11.2H39.2V15.3H32.1V24H27.5Z"
        fill="currentColor"
      />
    </svg>
  );
}
