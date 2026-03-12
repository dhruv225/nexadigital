import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { PublicLayout } from "@/components/public-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Zap, Code, Palette, TrendingUp, Globe, Shield, BarChart, Cpu, Layers, Star, Target, Rocket } from "lucide-react";
import type { Service } from "@shared/schema";
import { useMeta } from "@/hooks/use-meta";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap, Code, Palette, TrendingUp, Globe, Shield, BarChart, Cpu, Layers, Star, Target, Rocket,
};

const process = [
  { step: "01", title: "Discovery", desc: "We start by understanding your business, goals, and target audience." },
  { step: "02", title: "Strategy", desc: "We develop a comprehensive strategy tailored to your unique needs." },
  { step: "03", title: "Execution", desc: "Our expert team brings the strategy to life with precision and creativity." },
  { step: "04", title: "Launch & Grow", desc: "We launch your project and continue to optimize for growth." },
];

export default function PublicServices() {
  const { data: services = [], isLoading } = useQuery<Service[]>({ queryKey: ["/api/services"] });

  useMeta({
    title: "Services | NexaDigital",
    description: "Explore our complete range of digital services including web development, UI/UX design, and digital marketing.",
    keywords: "services, web development services, UI/UX, digital marketing",
  });

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-20 bg-gradient-to-br from-background to-primary/5 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-20 w-64 h-64 bg-accent/8 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-64 h-64 bg-primary/8 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <Badge className="mb-4" variant="secondary">Services</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">Complete Digital Solutions</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            From web development and design to digital marketing and analytics, we offer everything your business needs to succeed online.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <div key={i} className="h-56 bg-muted animate-pulse rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.filter(s => s.isActive).map(service => {
              const IconComp = ICON_MAP[service.icon] || Zap;
              return (
                <Card key={service.id} className="border hover-elevate group" data-testid={`card-service-${service.id}`}>
                  <CardContent className="p-6">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                      <IconComp className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-3">{service.title}</h3>
                    <p className="text-muted-foreground leading-relaxed text-sm">{service.description}</p>
                    <div className="mt-5 pt-4 border-t space-y-1.5">
                      {["Custom solutions", "Expert team", "Fast delivery"].map(feature => (
                        <div key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />{feature}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Process */}
      <section className="py-20 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-3" variant="secondary">Our Process</Badge>
            <h2 className="text-3xl font-bold text-foreground mb-3">How We Work</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">A proven process that delivers results every time.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {process.map((step, idx) => (
              <div key={step.step} className="relative">
                {idx < process.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-[calc(100%-1rem)] w-8 h-0.5 bg-border" />
                )}
                <Card className="border hover-elevate" data-testid={`card-process-${step.step}`}>
                  <CardContent className="p-6">
                    <div className="text-3xl font-black text-primary/20 mb-3">{step.step}</div>
                    <h3 className="font-bold text-foreground mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.desc}</p>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">Ready to Get Started?</h2>
        <p className="text-muted-foreground mb-8 text-lg">Let's discuss your project and create something amazing together.</p>
        <Link href="/contact">
          <Button size="lg" className="gap-2" data-testid="button-services-cta">
            Contact Us Today <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </section>
    </PublicLayout>
  );
}
