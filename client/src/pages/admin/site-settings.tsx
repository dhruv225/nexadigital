import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Globe, Phone, Mail, MapPin, Share2 } from "lucide-react";
import type { SiteSettings, InsertSiteSettings } from "@shared/schema";

export default function AdminSiteSettings() {
  const { toast } = useToast();
  const { data: settings, isLoading } = useQuery<SiteSettings>({ queryKey: ["/api/settings/site"] });
  const [form, setForm] = useState<InsertSiteSettings>({
    siteName: "", tagline: "", logo: "", phone: "", email: "", address: "",
    socialTwitter: "", socialLinkedin: "", socialFacebook: "",
  });

  useEffect(() => {
    if (settings) {
      setForm({
        siteName: settings.siteName, tagline: settings.tagline, logo: settings.logo,
        phone: settings.phone, email: settings.email, address: settings.address,
        socialTwitter: settings.socialTwitter, socialLinkedin: settings.socialLinkedin,
        socialFacebook: settings.socialFacebook,
      });
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: (data: InsertSiteSettings) => apiRequest("PUT", "/api/settings/site", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/settings/site"] }); toast({ title: "Settings saved!" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); mutation.mutate(form); };

  if (isLoading) return <div className="p-6 space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />)}</div>;

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Site Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure your website's general information</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card className="border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2"><Globe className="w-4 h-4 text-primary" />Basic Information</CardTitle>
            <CardDescription>Your website's identity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Site Name</Label>
                <Input value={form.siteName} onChange={e => setForm(f => ({ ...f, siteName: e.target.value }))} required data-testid="input-site-name" />
              </div>
              <div className="space-y-2">
                <Label>Tagline</Label>
                <Input value={form.tagline} onChange={e => setForm(f => ({ ...f, tagline: e.target.value }))} data-testid="input-tagline" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Logo URL</Label>
              <Input value={form.logo} onChange={e => setForm(f => ({ ...f, logo: e.target.value }))} placeholder="https://..." data-testid="input-logo" />
            </div>
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card className="border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2"><Phone className="w-4 h-4 text-primary" />Contact Information</CardTitle>
            <CardDescription>How customers can reach you</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Phone className="w-3 h-3" />Phone</Label>
                <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1 (555) 000-0000" data-testid="input-phone" />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Mail className="w-3 h-3" />Email</Label>
                <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="hello@example.com" data-testid="input-email-setting" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2"><MapPin className="w-3 h-3" />Address</Label>
              <Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="123 Main St, City, State" data-testid="input-address" />
            </div>
          </CardContent>
        </Card>

        {/* Social Media */}
        <Card className="border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2"><Share2 className="w-4 h-4 text-primary" />Social Media</CardTitle>
            <CardDescription>Your social media profiles</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Twitter / X</Label>
              <Input value={form.socialTwitter} onChange={e => setForm(f => ({ ...f, socialTwitter: e.target.value }))} placeholder="https://twitter.com/..." data-testid="input-twitter" />
            </div>
            <div className="space-y-2">
              <Label>LinkedIn</Label>
              <Input value={form.socialLinkedin} onChange={e => setForm(f => ({ ...f, socialLinkedin: e.target.value }))} placeholder="https://linkedin.com/..." data-testid="input-linkedin" />
            </div>
            <div className="space-y-2">
              <Label>Facebook</Label>
              <Input value={form.socialFacebook} onChange={e => setForm(f => ({ ...f, socialFacebook: e.target.value }))} placeholder="https://facebook.com/..." data-testid="input-facebook" />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-save-settings">
          <Save className="w-4 h-4 mr-2" />
          {mutation.isPending ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </div>
  );
}
