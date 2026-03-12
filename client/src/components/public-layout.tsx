import { type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { SiteSettings } from "@shared/schema";
import { Globe, Phone, Mail, MapPin, Menu, X, Twitter, Linkedin, Facebook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChatBot } from "@/components/chatbot";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: settings } = useQuery<SiteSettings>({ queryKey: ["/api/settings/site"] });

  const siteName = settings?.siteName || "NexaDigital";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 font-bold text-lg text-foreground no-underline">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Globe className="w-4 h-4 text-white" />
              </div>
              {siteName}
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3.5 py-2 rounded-md text-sm font-medium transition-colors no-underline",
                    location === link.href ? "text-primary bg-primary/8" : "text-muted-foreground hover-elevate"
                  )}
                  data-testid={`nav-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <Link href="/contact">
                <Button size="sm" className="hidden md:flex" data-testid="button-get-in-touch">Get in Touch</Button>
              </Link>
              <Button size="icon" variant="ghost" className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)} data-testid="button-mobile-menu">
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t bg-background px-4 py-3 space-y-1">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={cn("block px-3 py-2 rounded-md text-sm font-medium no-underline", location === link.href ? "text-primary bg-primary/8" : "text-muted-foreground")}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/contact">
              <Button className="w-full mt-2" size="sm" onClick={() => setMobileOpen(false)}>Get in Touch</Button>
            </Link>
          </div>
        )}
      </header>

      {/* Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-[hsl(222,47%,10%)] text-slate-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  <Globe className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-white text-lg">{siteName}</span>
              </div>
              <p className="text-sm text-slate-400 mb-4 max-w-xs">{settings?.tagline || "Building Digital Excellence"}</p>
              <div className="flex gap-3">
                {settings?.socialTwitter && <a href={settings.socialTwitter} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"><Twitter className="w-3.5 h-3.5" /></a>}
                {settings?.socialLinkedin && <a href={settings.socialLinkedin} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"><Linkedin className="w-3.5 h-3.5" /></a>}
                {settings?.socialFacebook && <a href={settings.socialFacebook} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"><Facebook className="w-3.5 h-3.5" /></a>}
              </div>
            </div>
            <div>
              <p className="font-semibold text-white mb-3 text-sm">Navigation</p>
              <ul className="space-y-2">
                {navLinks.map(link => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-slate-400 hover:text-white transition-colors no-underline">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-white mb-3 text-sm">Contact</p>
              <ul className="space-y-2">
                {settings?.phone && <li className="flex items-start gap-2 text-sm text-slate-400"><Phone className="w-3.5 h-3.5 mt-0.5 shrink-0" />{settings.phone}</li>}
                {settings?.email && <li className="flex items-start gap-2 text-sm text-slate-400"><Mail className="w-3.5 h-3.5 mt-0.5 shrink-0" />{settings.email}</li>}
                {settings?.address && <li className="flex items-start gap-2 text-sm text-slate-400"><MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />{settings.address}</li>}
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 mt-10 pt-6 text-center">
            <p className="text-xs text-slate-500">&copy; {new Date().getFullYear()} {siteName}. All rights reserved. Powered by NexaCMS.</p>
          </div>
        </div>
      </footer>

      <ChatBot />
    </div>
  );
}
