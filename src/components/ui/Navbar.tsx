"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import ScrollProgress from "./ScrollProgress";
import ThemeToggle from "./ThemeToggle";

interface NavLink { href: string; label: string; badge?: boolean }
const links: NavLink[] = [
  { href: "/",           label: "Home" },
  { href: "/projects",   label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/education",  label: "Education" },
  { href: "/blog",       label: "Blog" },
  // { href: "/games",      label: "Games" },
  { href: "/about",      label: "About" },
  { href: "/contact",    label: "Contact" },
];

interface NavbarProps {
  resumeUrl?: string | null;
  available?: boolean;
}

export default function Navbar({ resumeUrl, available = true }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <>
      <ScrollProgress />
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-[rgba(255,255,255,0.06)] bg-[rgba(3,3,9,0.85)] backdrop-blur-xl shadow-[0_1px_0_rgba(255,255,255,0.04)]"
            : "bg-transparent"
        )}
      >
        <nav className="max-w-6xl mx-auto px-6 h-[68px] flex items-center justify-between gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-7 h-7 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center group-hover:bg-accent/30 transition-colors">
              <span className="text-accent-light font-mono text-xs font-bold">H</span>
            </div>
            <span className="text-sm font-semibold text-text tracking-tight hidden sm:block">
              Harivansh
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-3 py-2 text-sm rounded-lg transition-colors duration-200 whitespace-nowrap",
                    active
                      ? "text-text"
                      : "text-text-muted hover:text-text"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 bg-surface-3 rounded-lg"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {link.label}
                    {link.badge && (
                      <span
                        className="text-[8px] font-mono font-bold px-1 py-0.5 rounded"
                        style={{ background: "rgba(6,214,255,0.15)", color: "#06d6ff", border: "1px solid rgba(6,214,255,0.3)" }}
                      >
                        NEW
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Right */}
          <div className="hidden md:flex items-center gap-3 flex-shrink-0">
            <ThemeToggle />
            {available && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/10 border border-success/20 text-success text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                Available
              </div>
            )}
            <Link href="/resume" className="btn-secondary py-2 text-xs">
              Resume
            </Link>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary py-2 text-xs"
                title="Download PDF"
              >
                <Download size={13} />
              </a>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 text-text-muted hover:text-text transition-colors rounded-lg hover:bg-surface-2"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        {/* Mobile menu */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="md:hidden border-t border-[rgba(255,255,255,0.06)] bg-[rgba(3,3,9,0.95)] backdrop-blur-xl overflow-hidden"
            >
              <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col gap-1">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "px-4 py-3 text-sm rounded-xl transition-all duration-200",
                      pathname === link.href
                        ? "text-text bg-surface-3"
                        : "text-text-muted hover:text-text hover:bg-surface-2"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      {link.label}
                      {link.badge && (
                        <span
                          className="text-[8px] font-mono font-bold px-1 py-0.5 rounded"
                          style={{ background: "rgba(6,214,255,0.15)", color: "#06d6ff", border: "1px solid rgba(6,214,255,0.3)" }}
                        >
                          NEW
                        </span>
                      )}
                    </span>
                  </Link>
                ))}
                <div className="mt-2 pt-2 border-t border-[rgba(255,255,255,0.06)] flex items-center gap-3">
                  {available && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/10 border border-success/20 text-success text-xs font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                      Available for work
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
