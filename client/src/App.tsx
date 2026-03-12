import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import NotFound from "@/pages/not-found";
import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminPages from "@/pages/admin/pages";
import AdminServices from "@/pages/admin/services";
import AdminBlog from "@/pages/admin/blog";
import AdminLeads from "@/pages/admin/leads";
import AdminSiteSettings from "@/pages/admin/site-settings";
import AdminThemeSettings from "@/pages/admin/theme-settings";
import PublicHome from "@/pages/public/home";
import PublicAbout from "@/pages/public/about";
import PublicServices from "@/pages/public/services";
import PublicBlog from "@/pages/public/blog";
import PublicBlogPost from "@/pages/public/blog-post";
import PublicContact from "@/pages/public/contact";
import { AdminLayout } from "@/components/admin-layout";

function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Redirect to="/admin/login" />;
  return <AdminLayout><Component /></AdminLayout>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={PublicHome} />
      <Route path="/about" component={PublicAbout} />
      <Route path="/services" component={PublicServices} />
      <Route path="/blog" component={PublicBlog} />
      <Route path="/blog/:slug" component={PublicBlogPost} />
      <Route path="/contact" component={PublicContact} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin">{() => <AdminRoute component={AdminDashboard} />}</Route>
      <Route path="/admin/pages">{() => <AdminRoute component={AdminPages} />}</Route>
      <Route path="/admin/services">{() => <AdminRoute component={AdminServices} />}</Route>
      <Route path="/admin/blog">{() => <AdminRoute component={AdminBlog} />}</Route>
      <Route path="/admin/leads">{() => <AdminRoute component={AdminLeads} />}</Route>
      <Route path="/admin/settings">{() => <AdminRoute component={AdminSiteSettings} />}</Route>
      <Route path="/admin/theme">{() => <AdminRoute component={AdminThemeSettings} />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
