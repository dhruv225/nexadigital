import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { PublicLayout } from "@/components/public-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle, Zap, Code, Palette, TrendingUp, Globe, Shield, BarChart, Cpu, Layers, Star, Target, Rocket } from "lucide-react";
import type { Service, BlogPost, SiteSettings } from "@shared/schema";
import { format } from "date-fns";
import { useMeta } from "@/hooks/use-meta";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap, Code, Palette, TrendingUp, Globe, Shield, BarChart, Cpu, Layers, Star, Target, Rocket,
};

export default function PublicHome() {
  const { data: services = [] } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: posts = [] } = useQuery<BlogPost[]>({ queryKey: ["/api/blog"] });
  const { data: settings } = useQuery<SiteSettings>({ queryKey: ["/api/settings/site"] });

  const siteName = settings?.siteName || "NexaDigital";
  const tagline = settings?.tagline || "Building Digital Excellence";

  useMeta({
    title: `${tagline} | ${siteName}`,
    description: "Full-service digital agency for web development, design, and marketing.",
    keywords: "digital agency, web development, web design, marketing, NexaDigital",
  });

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5 pt-20 pb-28">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 right-20 w-80 h-80 bg-primary/8 rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-10 w-60 h-60 bg-accent/8 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="mb-6 text-xs px-3 py-1" data-testid="badge-hero">
              Digital Agency
            </Badge>
            <h1 className="text-5xl sm:text-6xl font-bold text-foreground leading-tight mb-6" data-testid="text-hero-title">
              {tagline}
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              We craft stunning digital experiences that drive growth and transform businesses. From web development to digital marketing, we're your complete digital partner.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/contact">
                <Button size="lg" className="gap-2" data-testid="button-hero-cta">
                  Get Started Today <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/services">
                <Button size="lg" variant="outline" data-testid="button-hero-services">
                  Our Services
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap gap-6 justify-center mt-10 text-sm text-muted-foreground">
              {["No setup fees", "Fast delivery", "24/7 support"].map(item => (
                <div key={item} className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-primary/5 border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[{ value: "150+", label: "Projects Delivered" }, { value: "98%", label: "Client Satisfaction" }, { value: "7+", label: "Years Experience" }, { value: "24/7", label: "Support" }].map(stat => (
              <div key={stat.label}>
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      {services.filter(s => s.isActive).length > 0 && (
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-3" variant="secondary">What We Do</Badge>
            <h2 className="text-3xl font-bold text-foreground mb-3">Our Services</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Comprehensive digital solutions tailored to help your business thrive in the digital age.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.filter(s => s.isActive).map(service => {
              const IconComp = ICON_MAP[service.icon] || Zap;
              return (
                <Card key={service.id} className="border hover-elevate group" data-testid={`card-service-${service.id}`}>
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <IconComp className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-bold text-foreground text-lg mb-2">{service.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{service.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <div className="text-center mt-8">
            <Link href="/services">
              <Button variant="outline" className="gap-2">View All Services <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="bg-gradient-to-r from-primary to-primary/80 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Transform Your Digital Presence?</h2>
          <p className="text-white/80 mb-8 text-lg">Join 150+ businesses that trust {siteName} to power their digital growth.</p>
          <Link href="/contact">
            <Button size="lg" variant="outline" className="bg-white text-primary border-white gap-2" data-testid="button-cta-contact">
              Start Your Project Today <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Blog Preview */}
      {posts.filter(p => p.isPublished).length > 0 && (
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <Badge className="mb-2" variant="secondary">Latest Insights</Badge>
              <h2 className="text-3xl font-bold text-foreground">From Our Blog</h2>
            </div>
            <Link href="/blog">
              <Button variant="outline" className="gap-2 hidden sm:flex">All Posts <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.filter(p => p.isPublished).slice(0, 3).map(post => (
              <Card key={post.id} className="border hover-elevate group overflow-hidden" data-testid={`card-blog-${post.id}`}>
                <div className="h-40 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <Code className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <CardContent className="p-5">
                  <p className="text-xs text-muted-foreground mb-2">{format(new Date(post.createdAt), "MMMM d, yyyy")}</p>
                  <h3 className="font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">{post.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
                  <Link href={`/blog/${post.slug}`}>
                    <Button variant="ghost" size="sm" className="mt-3 gap-1 p-0 h-auto text-primary">
                      Read More <ArrowRight className="w-3 h-3" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </PublicLayout>
  );
}
