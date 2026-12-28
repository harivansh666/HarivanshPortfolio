import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import GradientOrbs from "@/components/ui/GradientOrbs";
import {
  Mail, MapPin, Github, Linkedin, Twitter, Calendar,
  Clock, CheckCircle2, ExternalLink,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Harivansh — available for full-time roles, freelance projects, and collaborations.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const config = await prisma.siteConfig.findFirst();
  const email = config?.email ?? "jazzz1815@gmail.com";
  const location = config?.location ?? "India";
  const githubUrl = config?.githubUrl ?? "";
  const linkedinUrl = config?.linkedinUrl ?? "";
  const twitterUrl = config?.twitterUrl ?? "";
  const available = config?.heroAvailable ?? true;
  const availableFrom = config?.availableFrom;
  const responseTime = config?.responseTime ?? "within 24 hours";
  const calendarUrl = config?.calendarUrl;

  const socials = [
    { icon: Github,   href: githubUrl,   label: "GitHub",   color: "var(--color-text-muted)" },
    { icon: Linkedin, href: linkedinUrl, label: "LinkedIn", color: "#0a66c2" },
    { icon: Twitter,  href: twitterUrl,  label: "Twitter",  color: "#1da1f2" },
  ].filter((s) => s.href);

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: "var(--color-bg)" }}>
      <GradientOrbs />
      <div className="dot-bg absolute inset-0 opacity-60" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-24">
        {/* Header */}
        <div className="mb-14 max-w-xl">
          <p className="section-label mb-4">Get in Touch</p>
          <h1 className="text-display-xl font-black mb-5">
            <span style={{ color: "var(--color-text)" }}>Let&apos;s Build</span>
            <br />
            <span className="gradient-text">Something</span>
          </h1>
          <p className="text-lg leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
            Open to full-time roles, freelance projects, and interesting conversations. I respond to every message.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 max-w-xl">
          {/* Contact form (ContactForm) hidden for now — wire to email/API when ready. */}
          <div className="space-y-6">
            {/* Availability card */}
            <div
              className="rounded-2xl p-6"
              style={{
                background: available ? "rgba(0,255,157,0.04)" : "rgba(245,158,11,0.04)",
                border: available ? "1px solid rgba(0,255,157,0.2)" : "1px solid rgba(245,158,11,0.2)",
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="relative flex h-3 w-3">
                  <span
                    className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                    style={{ background: available ? "#00ff9d" : "#f59e0b" }}
                  />
                  <span
                    className="relative inline-flex rounded-full h-3 w-3"
                    style={{ background: available ? "#00ff9d" : "#f59e0b" }}
                  />
                </span>
                <span
                  className="text-sm font-semibold"
                  style={{ color: available ? "#00ff9d" : "#f59e0b" }}
                >
                  {available ? "Currently Available" : "Not Available Right Now"}
                </span>
              </div>
              {available ? (
                <p className="text-sm leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
                  Open to <strong style={{ color: "var(--color-text)" }}>full-time roles</strong>,{" "}
                  <strong style={{ color: "var(--color-text)" }}>freelance projects</strong>, and{" "}
                  <strong style={{ color: "var(--color-text)" }}>collaborations</strong>.
                  {availableFrom && ` Available from ${availableFrom}.`}
                </p>
              ) : (
                <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                  Currently engaged full-time.{availableFrom && ` Available from ${availableFrom}.`}
                </p>
              )}
            </div>

            {/* Calendar booking */}
            {calendarUrl && (
              <a
                href={calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl p-5 transition-all duration-300 hover:shadow-card-hover group"
                style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}
                >
                  <Calendar size={18} className="text-accent-light" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>
                    Schedule a Call
                  </p>
                  <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                    Book a 30-min call directly
                  </p>
                </div>
                <ExternalLink size={14} style={{ color: "var(--color-text-subtle)" }} className="transition-transform group-hover:translate-x-0.5" />
              </a>
            )}

            {/* Contact details */}
            <div
              className="rounded-2xl p-5 space-y-4"
              style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
            >
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--color-surface-2)" }}>
                  <Mail size={14} style={{ color: "var(--color-text-muted)" }} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: "var(--color-text-subtle)" }}>Email</p>
                  <a href={`mailto:${email}`}
                    className="font-medium hover:text-accent-light transition-colors"
                    style={{ color: "var(--color-text)" }}
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--color-surface-2)" }}>
                  <MapPin size={14} style={{ color: "var(--color-text-muted)" }} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: "var(--color-text-subtle)" }}>Location</p>
                  <p className="font-medium" style={{ color: "var(--color-text)" }}>{location}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--color-surface-2)" }}>
                  <Clock size={14} style={{ color: "var(--color-text-muted)" }} />
                </div>
                <div>
                  <p className="text-xs" style={{ color: "var(--color-text-subtle)" }}>Response Time</p>
                  <p className="font-medium" style={{ color: "var(--color-text)" }}>
                    Typically {responseTime}
                  </p>
                </div>
              </div>
            </div>

            {/* Social links */}
            {socials.length > 0 && (
              <div className="flex gap-3">
                {socials.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 hover:shadow-card-hover"
                    style={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    <Icon size={15} /> {label}
                  </a>
                ))}
              </div>
            )}

            {/* Trust signal */}
            <div className="flex items-start gap-2 text-xs" style={{ color: "var(--color-text-subtle)" }}>
              <CheckCircle2 size={13} className="text-[#00ff9d] mt-0.5 flex-shrink-0" />
              <span>Every message gets a personal reply — no automated responses, no templates.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
