import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { PublicLayout } from "@/components/public-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Phone, Mail, MapPin, CheckCircle, Send, Clock, MessageSquare } from "lucide-react";
import type { SiteSettings } from "@shared/schema";
import { useMeta } from "@/hooks/use-meta";

export default function PublicContact() {
  const { data: settings } = useQuery<SiteSettings>({ queryKey: ["/api/settings/site"] });
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });

  useMeta({
    title: `Contact ${settings?.siteName || "NexaDigital"}`,
    description: "Get in touch with NexaDigital to discuss your next digital project.",
    keywords: "contact, NexaDigital contact, project inquiry",
  });

  const mutation = useMutation({
    mutationFn: (data: typeof form) => apiRequest("POST", "/api/leads", data),
    onSuccess: () => { setSubmitted(true); setForm({ name: "", email: "", phone: "", message: "" }); },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    mutation.mutate(form);
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-20 bg-gradient-to-br from-background to-primary/5 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-10 left-20 w-64 h-64 bg-accent/8 rounded-full blur-3xl" />
          <div className="absolute top-10 right-10 w-48 h-48 bg-primary/8 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <Badge className="mb-4" variant="secondary">Contact</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">Let's Work Together</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ready to start your project? We'd love to hear from you. Send us a message and we'll get back to you within 24 hours.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-5">Get in Touch</h2>
              <div className="space-y-4">
                {settings?.phone && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Phone</p>
                      <p className="text-sm text-muted-foreground">{settings.phone}</p>
                    </div>
                  </div>
                )}
                {settings?.email && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Email</p>
                      <p className="text-sm text-muted-foreground">{settings.email}</p>
                    </div>
                  </div>
                )}
                {settings?.address && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Address</p>
                      <p className="text-sm text-muted-foreground">{settings.address}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">Why Choose Us?</h3>
              {["Free initial consultation", "Response within 24 hours", "No long-term contracts", "Transparent pricing"].map(item => (
                <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />{item}
                </div>
              ))}
            </div>

            <Card className="border bg-primary/5">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <p className="text-sm font-medium text-foreground">Business Hours</p>
                </div>
                <p className="text-sm text-muted-foreground">Monday–Friday: 9am – 6pm EST</p>
                <p className="text-sm text-muted-foreground">Saturday: 10am – 2pm EST</p>
                <p className="text-sm text-muted-foreground">Sunday: Closed</p>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card className="border">
              <CardContent className="p-6 sm:p-8">
                {submitted ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">Message Sent!</h3>
                    <p className="text-muted-foreground mb-6">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                    <Button onClick={() => setSubmitted(false)} variant="outline" data-testid="button-send-another">
                      <MessageSquare className="w-4 h-4 mr-2" />Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <h2 className="text-xl font-bold text-foreground mb-1">Send Us a Message</h2>
                      <p className="text-sm text-muted-foreground">Fill out the form below and we'll get back to you shortly.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name *</Label>
                        <Input id="name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="John Doe" required data-testid="input-contact-name" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input id="email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="john@example.com" required data-testid="input-contact-email" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number (Optional)</Label>
                      <Input id="phone" type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1 (555) 000-0000" data-testid="input-contact-phone" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message">Your Message *</Label>
                      <Textarea
                        id="message"
                        value={form.message}
                        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                        rows={6}
                        placeholder="Tell us about your project, goals, and any specific requirements..."
                        required
                        data-testid="input-contact-message"
                      />
                    </div>
                    <Button type="submit" className="w-full gap-2" disabled={mutation.isPending} size="lg" data-testid="button-submit-contact">
                      {mutation.isPending ? (
                        <>Sending...</>
                      ) : (
                        <><Send className="w-4 h-4" />Send Message</>
                      )}
                    </Button>
                    {mutation.isError && (
                      <p className="text-sm text-destructive text-center">Something went wrong. Please try again.</p>
                    )}
                    <p className="text-xs text-center text-muted-foreground">
                      By submitting this form, you agree to our privacy policy. We'll never spam you.
                    </p>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Map placeholder */}
      <section className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl overflow-hidden border h-64 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
          <div className="text-center">
            <MapPin className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">{settings?.address || "123 Digital Avenue, Tech City"}</p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
