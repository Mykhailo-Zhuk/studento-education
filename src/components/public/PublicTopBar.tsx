"use client";

import BrandMark from "@/components/ui/BrandMark";
import CountdownTimer from "./CountdownTimer";

interface PublicTopBarProps {
  expiresAt?: string;
}

export default function PublicTopBar({ expiresAt }: PublicTopBarProps) {
  return (
    <header className="sticky top-0 z-40 w-full h-16 bg-bg-dark border-b border-border-dark flex items-center justify-between px-4 sm:px-8">
      <div className="hidden sm:flex items-center gap-2.5">
        <BrandMark size={26} />
        <h1 className="text-[#f7f7f5] text-[17px] font-semibold tracking-tight">
          Studento Education
        </h1>
      </div>
      <div className="flex items-center gap-4">
        {expiresAt && <CountdownTimer expiresAt={expiresAt} />}
        <span className="hidden sm:inline font-mono-tabular text-[#8f8f89] text-[13px]">
          Student View
        </span>
      </div>
    </header>
  );
}
