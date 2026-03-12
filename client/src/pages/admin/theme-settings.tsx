import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Palette, Type, Sun, Moon } from "lucide-react";
import type { ThemeSettings, InsertThemeSettings } from "@shared/schema";

const FONTS = ["Inter", "Poppins", "Roboto", "Montserrat", "Open Sans", "Lora", "Playfair Display", "Space Grotesk"];
const PRIMARY_COLORS = [
  { label: "Blue", value: "#3B82F6" },
  { label: "Indigo", value: "#6366F1" },
  { label: "Purple", value: "#8B5CF6" },
  { label: "Green", value: "#10B981" },
  { label: "Orange", value: "#F59E0B" },
  { label: "Red", value: "#EF4444" },
  { label: "Pink", value: "#EC4899" },
  { label: "Teal", value: "#14B8A6" },
];
const SECONDARY_COLORS = [
  { label: "Purple", value: "#8B5CF6" },
  { label: "Blue", value: "#3B82F6" },
  { label: "Green", value: "#10B981" },
  { label: "Orange", value: "#F97316" },
  { label: "Pink", value: "#EC4899" },
  { label: "Teal", value: "#14B8A6" },
  { label: "Yellow", value: "#EAB308" },
  { label: "Cyan", value: "#06B6D4" },
];

export default function AdminThemeSettings() {
  const { toast } = useToast();
  const { data: settings, isLoading } = useQuery<ThemeSettings>({ queryKey: ["/api/settings/theme"] });
  const [form, setForm] = useState<InsertThemeSettings>({
    primaryColor: "#3B82F6", secondaryColor: "#8B5CF6", fontFamily: "Inter", darkMode: false,
  });

  useEffect(() => {
    if (settings) setForm({ primaryColor: settings.primaryColor, secondaryColor: settings.secondaryColor, fontFamily: settings.fontFamily, darkMode: settings.darkMode });
  }, [settings]);

  const mutation = useMutation({
    mutationFn: (data: InsertThemeSettings) => apiRequest("PUT", "/api/settings/theme", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/settings/theme"] }); toast({ title: "Theme saved!" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); mutation.mutate(form); };

  if (isLoading) return <div className="p-6 space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />)}</div>;

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Theme Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Customize your website's visual appearance</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Colors */}
        <Card className="border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2"><Palette className="w-4 h-4 text-primary" />Color Scheme</CardTitle>
            <CardDescription>Choose your primary and secondary brand colors</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>Primary Color</Label>
              <div className="flex flex-wrap gap-2">
                {PRIMARY_COLORS.map(color => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, primaryColor: color.value }))}
                    className={`flex flex-col items-center gap-1 group`}
                    data-testid={`button-primary-${color.label.toLowerCase()}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg border-2 transition-transform group-hover:scale-110 ${form.primaryColor === color.value ? "border-foreground scale-110" : "border-transparent"}`}
                      style={{ backgroundColor: color.value }}
                    />
                    <span className="text-xs text-muted-foreground">{color.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input type="color" value={form.primaryColor} onChange={e => setForm(f => ({ ...f, primaryColor: e.target.value }))} className="w-9 h-9 rounded cursor-pointer border border-input" data-testid="input-primary-color" />
                <span className="text-sm text-muted-foreground font-mono">{form.primaryColor}</span>
              </div>
            </div>

            <div className="space-y-3">
              <Label>Secondary Color</Label>
              <div className="flex flex-wrap gap-2">
                {SECONDARY_COLORS.map(color => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, secondaryColor: color.value }))}
                    className="flex flex-col items-center gap-1 group"
                  >
                    <div
                      className={`w-10 h-10 rounded-lg border-2 transition-transform group-hover:scale-110 ${form.secondaryColor === color.value ? "border-foreground scale-110" : "border-transparent"}`}
                      style={{ backgroundColor: color.value }}
                    />
                    <span className="text-xs text-muted-foreground">{color.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input type="color" value={form.secondaryColor} onChange={e => setForm(f => ({ ...f, secondaryColor: e.target.value }))} className="w-9 h-9 rounded cursor-pointer border border-input" data-testid="input-secondary-color" />
                <span className="text-sm text-muted-foreground font-mono">{form.secondaryColor}</span>
              </div>
            </div>

            {/* Preview */}
            <div className="p-4 rounded-lg border bg-muted/30">
              <p className="text-xs text-muted-foreground mb-3">Preview</p>
              <div className="flex gap-2 flex-wrap">
                <div className="h-9 px-4 rounded-md flex items-center text-sm text-white font-medium" style={{ backgroundColor: form.primaryColor }}>Primary Button</div>
                <div className="h-9 px-4 rounded-md flex items-center text-sm text-white font-medium" style={{ backgroundColor: form.secondaryColor }}>Secondary Button</div>
                <div className="h-9 w-9 rounded-full" style={{ backgroundColor: form.primaryColor }} />
                <div className="h-9 w-9 rounded-full" style={{ backgroundColor: form.secondaryColor }} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Typography */}
        <Card className="border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2"><Type className="w-4 h-4 text-primary" />Typography</CardTitle>
            <CardDescription>Choose your website's font family</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Font Family</Label>
              <Select value={form.fontFamily} onValueChange={v => setForm(f => ({ ...f, fontFamily: v }))}>
                <SelectTrigger data-testid="select-font">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FONTS.map(font => (
                    <SelectItem key={font} value={font} style={{ fontFamily: font }}>{font}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="p-4 rounded-lg border bg-muted/30" style={{ fontFamily: form.fontFamily }}>
              <p className="text-xs text-muted-foreground mb-1">Preview ({form.fontFamily})</p>
              <p className="text-lg font-bold">The quick brown fox jumps</p>
              <p className="text-sm text-muted-foreground">Over the lazy dog. Typography matters for user experience.</p>
            </div>
          </CardContent>
        </Card>

        {/* Dark Mode */}
        <Card className="border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              {form.darkMode ? <Moon className="w-4 h-4 text-primary" /> : <Sun className="w-4 h-4 text-primary" />}
              Display Mode
            </CardTitle>
            <CardDescription>Set the default display mode for your website</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Switch checked={form.darkMode} onCheckedChange={c => setForm(f => ({ ...f, darkMode: c }))} id="dark-mode" data-testid="switch-dark-mode" />
              <Label htmlFor="dark-mode">{form.darkMode ? "Dark Mode (default)" : "Light Mode (default)"}</Label>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-save-theme">
          <Save className="w-4 h-4 mr-2" />
          {mutation.isPending ? "Saving..." : "Save Theme Settings"}
        </Button>
      </form>
    </div>
  );
}
