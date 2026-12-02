"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import type { Locale } from "@/types/content";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";

type Link_ = { key: string; label: string; href: string };
type Group = { key: string; label: string; children: Link_[] };
export type NavModel = (Link_ | Group)[];

interface Props {
  locale: Locale;
  siteName: string;
  subtitle: string;
  nav: NavModel;
  labels: { menu: string; closeMenu: string; language: string; theme: string };
}

const norm = (p: string) => (p.endsWith("/") ? p : `${p}/`);

export function Header({ locale, siteName, subtitle, nav, labels }: Props) {
  const pathname = norm(usePathname() || "/");
  // The mobile menu is "open for a given path", so navigating automatically closes it.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const mobileOpen = openOnPath === pathname;
  const setMobileOpen = (open: boolean | ((v: boolean) => boolean)) =>
    setOpenOnPath((prev) => {
      const next = typeof open === "function" ? open(prev === pathname) : open;
      return next ? pathname : null;
    });
  const isActive = (h: string) => (h === `/${locale}/` ? pathname === h : pathname.startsWith(h));

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOnPath(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header
      role="banner"
      className="border-line bg-bg/95 sticky top-0 z-40 border-b backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-3 pb-3 sm:px-6 lg:pb-1">
        <Link href={`/${locale}/`} className="group min-w-0 leading-tight">
          <span className="text-ink group-hover:text-accent block truncate font-serif text-lg font-semibold sm:text-xl">
            {siteName}
          </span>
          <span className="text-muted block truncate text-sm">{subtitle}</span>
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          <LanguageSwitcher locale={locale} label={labels.language} />
          <ThemeToggle label={labels.theme} />
          <button
            type="button"
            className="text-ink hover:bg-accent-bg rounded p-2 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? labels.closeMenu : labels.menu}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </div>
      </div>

      <nav aria-label="Main" className="mx-auto hidden max-w-6xl px-4 sm:px-6 lg:block">
        <ul className="-ml-2.5 flex flex-wrap items-center text-[0.92rem] whitespace-nowrap">
          {nav.map((item) =>
            "children" in item ? (
              <li key={item.key}>
                <Dropdown group={item} isActive={isActive} />
              </li>
            ) : (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="text-ink/85 hover:text-accent aria-[current=page]:border-accent aria-[current=page]:text-accent block border-b-2 border-transparent px-2.5 py-2 aria-[current=page]:font-semibold"
                >
                  {item.label}
                </Link>
              </li>
            ),
          )}
        </ul>
      </nav>

      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!mobileOpen}
        className="border-line bg-bg max-h-[calc(100vh-4rem)] overflow-y-auto border-t lg:hidden"
      >
        <ul className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          {nav
            .flatMap((item) => ("children" in item ? item.children : [item]))
            .map((l) => (
              <li key={l.key}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className="border-line/60 text-ink aria-[current=page]:text-accent block border-b py-2.5 last:border-0 aria-[current=page]:font-semibold"
                >
                  {l.label}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </header>
  );
}

function Dropdown({ group, isActive }: { group: Group; isActive: (h: string) => boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const active = group.children.some((c) => isActive(c.href));
  const menuId = `menu-${group.key}`;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const focusItem = (dir: 1 | -1) => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
    const i = items.indexOf(document.activeElement as HTMLAnchorElement);
    items[(i + dir + items.length) % items.length]?.focus();
  };

  return (
    <div
      ref={ref}
      className="relative"
      onBlur={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => focusItem(1));
          }
        }}
        className={`hover:text-accent flex items-center gap-1 border-b-2 px-2.5 py-2 ${active ? "border-accent text-accent font-semibold" : "text-ink/85 border-transparent"}`}
      >
        {group.label}
        <ChevronDown size={15} aria-hidden className={open ? "rotate-180" : ""} />
      </button>
      <ul
        id={menuId}
        hidden={!open}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            focusItem(1);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            focusItem(-1);
          }
        }}
        className="border-line bg-surface absolute left-0 mt-1 min-w-56 rounded-md border py-1 shadow-sm"
      >
        {group.children.map((c) => (
          <li key={c.key}>
            <Link
              href={c.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(c.href) ? "page" : undefined}
              className="text-ink hover:bg-accent-bg hover:text-accent aria-[current=page]:text-accent block px-4 py-2 aria-[current=page]:font-semibold"
            >
              {c.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
