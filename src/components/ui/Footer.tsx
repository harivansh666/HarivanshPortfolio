import Link from "next/link";
import { Github, Linkedin, Twitter, Mail } from "lucide-react";
import type { SiteConfig } from "@/types";

interface FooterProps {
  config: SiteConfig;
}

export default function Footer({ config }: FooterProps) {
  return (
    <footer className="border-t border-[rgba(255,255,255,0.05)] bg-background">
      <div className="max-w-6xl mx-auto px-6 py-14">
        <div className="flex flex-col md:flex-row items-start justify-between gap-10">
          <div className="max-w-xs">
            <Link href="/" className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center">
                <span className="text-accent-light font-mono text-xs font-bold">H</span>
              </div>
              <span className="text-sm font-semibold text-text">Harivansh</span>
            </Link>
            <p className="text-sm text-text-subtle leading-relaxed">
              Backend Developer. Building APIs and backend systems with
              Node.js, NestJS, and TypeScript.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-10">
            <div>
              <p className="text-xs font-semibold text-text-subtle uppercase tracking-widest mb-4">
                Navigation
              </p>
              <nav className="flex flex-col gap-2">
                {[
                  { href: "/projects", label: "Projects" },
                  { href: "/experience", label: "Experience" },
                  { href: "/about", label: "About" },
                  { href: "/contact", label: "Contact" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-sm text-text-subtle hover:text-text-muted transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div>
              <p className="text-xs font-semibold text-text-subtle uppercase tracking-widest mb-4">
                Connect
              </p>
              <div className="flex flex-col gap-2">
                {[
                  { href: config.githubUrl, icon: Github, label: "GitHub" },
                  { href: config.linkedinUrl, icon: Linkedin, label: "LinkedIn" },
                  { href: config.twitterUrl, icon: Twitter, label: "Twitter" },
                  { href: `mailto:${config.email}`, icon: Mail, label: config.email },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith("http") ? "_blank" : undefined}
                    rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-2.5 text-sm text-text-subtle hover:text-text-muted transition-colors"
                  >
                    <s.icon size={13} />
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[rgba(255,255,255,0.04)] flex items-center justify-between">
          <p className="text-xs text-text-subtle">
            © {new Date().getFullYear()} Harivansh. All rights reserved.
          </p>
          <p className="text-xs text-text-subtle">
            Built with Next.js · Prisma · Tailwind
          </p>
        </div>
      </div>
    </footer>
  );
}
