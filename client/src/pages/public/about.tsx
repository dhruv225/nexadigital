import { useQuery } from "@tanstack/react-query";
import { PublicLayout } from "@/components/public-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Target, Heart, Zap, Award, Globe } from "lucide-react";
import type { Page, SiteSettings } from "@shared/schema";
import { useMeta } from "@/hooks/use-meta";

const team = [
  { name: "Alex Thompson", role: "CEO & Co-founder", avatar: "AT", bio: "10+ years in digital strategy and product development." },
  { name: "Maria Santos", role: "Head of Design", avatar: "MS", bio: "Award-winning designer with a passion for user experience." },
  { name: "David Kim", role: "Lead Developer", avatar: "DK", bio: "Full-stack expert specializing in scalable web applications." },
  { name: "Lisa Chen", role: "Marketing Director", avatar: "LC", bio: "Data-driven marketer helping clients grow their online presence." },
];

const values = [
  { icon: Target, title: "Results-Driven", desc: "We measure everything and optimize for real business outcomes." },
  { icon: Heart, title: "Client-First", desc: "Your success is our success. We're invested in your growth." },
  { icon: Zap, title: "Innovation", desc: "We stay ahead of trends to give you a competitive advantage." },
  { icon: Globe, title: "Transparency", desc: "Clear communication and honest reporting at every step." },
];

export default function PublicAbout() {
  const { data: page } = useQuery<Page>({ queryKey: ["/api/pages/slug/about"] });
  const { data: settings } = useQuery<SiteSettings>({ queryKey: ["/api/settings/site"] });

  useMeta({
    title: page?.metaTitle || `About ${settings?.siteName || "NexaDigital"}`,
    description: page?.metaDescription,
    keywords: page?.metaKeywords,
  });

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-20 bg-gradient-to-br from-background to-primary/5 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 right-20 w-64 h-64 bg-primary/8 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-2xl">
            <Badge className="mb-4" variant="secondary">About Us</Badge>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">
              We Build Digital Products That Matter
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {settings?.siteName || "NexaDigital"} is a full-service digital agency dedicated to helping businesses succeed in the digital landscape. We combine creativity, technology, and strategy to deliver extraordinary results.
            </p>
          </div>
        </div>
      </section>

      {/* CMS Content */}
      {page?.content && (
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto prose prose-slate dark:prose-invert" dangerouslySetInnerHTML={{ __html: page.content }} />
        </section>
      )}

      {/* Values */}
      <section className="py-16 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-3" variant="secondary">Our Values</Badge>
            <h2 className="text-3xl font-bold text-foreground">What Drives Us</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(value => (
              <Card key={value.title} className="border hover-elevate text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <Badge className="mb-3" variant="secondary">Our Team</Badge>
          <h2 className="text-3xl font-bold text-foreground mb-3">Meet the People Behind {settings?.siteName || "NexaDigital"}</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">A diverse team of experts united by a passion for digital excellence.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {team.map(member => (
            <Card key={member.name} className="border hover-elevate text-center" data-testid={`card-team-${member.name.toLowerCase().replace(/\s+/g, "-")}`}>
              <CardContent className="p-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4">
                  <span className="text-xl font-bold text-white">{member.avatar}</span>
                </div>
                <h3 className="font-bold text-foreground">{member.name}</h3>
                <p className="text-xs text-primary font-medium mt-0.5">{member.role}</p>
                <p className="text-xs text-muted-foreground mt-2">{member.bio}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Awards */}
      <section className="py-16 bg-primary/5">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-8">Trusted by Industry Leaders</h2>
          <div className="flex flex-wrap gap-6 justify-center items-center">
            {["Awwwards", "CSS Design Awards", "Clutch Top Agency", "Google Partner", "Adobe Partner"].map(award => (
              <div key={award} className="flex items-center gap-2 px-4 py-2 rounded-full bg-background border text-sm text-muted-foreground">
                <Award className="w-4 h-4 text-primary" />{award}
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
