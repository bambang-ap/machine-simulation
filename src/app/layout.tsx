import type { Metadata } from "next";
import Link from "next/link";
import { MachineStoreHydration } from "@/features/machines/state/machine-store-hydration";
import "./globals.css";

export const metadata: Metadata = {
  title: "MachineSim | Machine configuration",
  description: "Configure industrial machines and prepare structured simulation models.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <MachineStoreHydration />
        <div className="min-h-screen bg-slate-50">
          <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
              <Link className="flex items-center gap-3" href="/machines">
                <span className="grid size-9 place-items-center rounded-lg bg-blue-700 text-sm font-bold text-white">M</span>
                <span><span className="block text-sm font-semibold tracking-tight text-slate-950">MachineSim</span><span className="block text-[11px] text-slate-500">Engineering workspace</span></span>
              </Link>
              <nav aria-label="Main navigation"><Link className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-700" href="/machines">Machines</Link></nav>
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">{children}</main>
          <footer className="mx-auto max-w-7xl px-5 pb-8 text-xs text-slate-400 sm:px-8">MachineSim · Machine configuration workspace</footer>
        </div>
      </body>
    </html>
  );
}
