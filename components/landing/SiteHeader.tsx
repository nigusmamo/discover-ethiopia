"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const NAV = [
  { label: "Home", href: "/#top" },
  { label: "Explore", href: "/#explore" },
  { label: "Heritage", href: "/#heritage" },
  { label: "About", href: "/#about" },
];

/** Fixed site navigation: transparent over the hero, solid once the page scrolls. */
export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        solid ? "bg-basalt/85 shadow-[0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 md:h-20">
        <Link href="/#top" className="group flex items-center gap-3" onClick={() => setOpen(false)}>
          <Mark />
          <span className="text-[0.8125rem] font-medium tracking-[0.28em] text-limestone">DISCOVER ETHIOPIA</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="group relative text-sm text-limestone-2 transition hover:text-limestone">
              {item.label}
              <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-bronze transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
          <Link
            href="/#heritage"
            className="rounded-full border border-bronze/60 px-5 py-2 text-sm text-limestone transition hover:border-bronze hover:bg-bronze hover:text-basalt"
          >
            Explore Heritage
          </Link>
        </nav>

        <button
          type="button"
          className="-mr-2 rounded-full p-2 text-limestone md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            ) : (
              <path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      <div
        id="mobile-menu"
        className={`grid overflow-hidden transition-[grid-template-rows] duration-500 md:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <nav aria-label="Main" className="min-h-0">
          <ul className="space-y-1 px-5 pb-6 pt-2">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="block border-b border-white/8 py-3 font-display text-2xl text-limestone"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-4">
              <Link
                href="/#heritage"
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="inline-block rounded-full bg-bronze px-5 py-2.5 text-sm font-medium text-basalt"
              >
                Explore Heritage
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

/** Brand mark: a Greek cross within a square, after the roof of Bete Giyorgis. */
function Mark() {
  return (
    <svg viewBox="0 0 28 28" className="size-7 text-bronze transition-transform duration-500 group-hover:rotate-90" aria-hidden>
      <rect x="1" y="1" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M11 5h6v6h6v6h-6v6h-6v-6H5v-6h6z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M13 11h2v2h2v2h-2v2h-2v-2h-2v-2h2z" fill="currentColor" />
    </svg>
  );
}
