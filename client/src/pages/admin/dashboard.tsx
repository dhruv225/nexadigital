import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Briefcase, BookOpen, MessageSquare, TrendingUp, Users, Globe, ArrowUpRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import type { Lead } from "@shared/schema";
import { format } from "date-fns";

const COLORS = ["hsl(217,91%,60%)", "hsl(262,83%,58%)", "hsl(152,60%,45%)", "hsl(38,92%,50%)"];

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<{ pages: number; blogPosts: number; leads: number; services: number }>({
    queryKey: ["/api/stats"],
  });
  const { data: leads } = useQuery<Lead[]>({ queryKey: ["/api/leads"] });

  const statCards = [
    { label: "Total Pages", value: stats?.pages ?? 0, icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10", change: "+2 this month" },
    { label: "Services", value: stats?.services ?? 0, icon: Briefcase, color: "text-purple-500", bg: "bg-purple-500/10", change: "All active" },
    { label: "Blog Posts", value: stats?.blogPosts ?? 0, icon: BookOpen, color: "text-green-500", bg: "bg-green-500/10", change: "+1 this week" },
    { label: "Total Leads", value: stats?.leads ?? 0, icon: MessageSquare, color: "text-orange-500", bg: "bg-orange-500/10", change: "3 new today" },
  ];

  const chartData = [
    { name: "Pages", value: stats?.pages ?? 0 },
    { name: "Services", value: stats?.services ?? 0 },
    { name: "Posts", value: stats?.blogPosts ?? 0 },
    { name: "Leads", value: stats?.leads ?? 0 },
  ];

  const leadsByStatus = leads ? [
    { name: "New", value: leads.filter(l => l.status === "new").length },
    { name: "Contacted", value: leads.filter(l => l.status === "contacted").length },
    { name: "Converted", value: leads.filter(l => l.status === "converted").length },
    { name: "Closed", value: leads.filter(l => l.status === "closed").length },
  ].filter(d => d.value > 0) : [];

  const statusColors: Record<string, string> = {
    new: "bg-blue-500/10 text-blue-600",
    contacted: "bg-yellow-500/10 text-yellow-600",
    converted: "bg-green-500/10 text-green-600",
    closed: "bg-gray-500/10 text-gray-600",
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Welcome back! Here's what's happening.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-md">
          <Globe className="w-3.5 h-3.5" />
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card key={card.label} className="border hover-elevate">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm text-muted-foreground">{card.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {statsLoading ? <span className="animate-pulse">–</span> : card.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{card.change}</p>
                </div>
                <div className={`p-2.5 rounded-lg ${card.bg}`}>
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <Card className="border lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Content Overview
            </CardTitle>
            <CardDescription>All content across your CMS</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-accent" />
              Lead Status
            </CardTitle>
            <CardDescription>Distribution by status</CardDescription>
          </CardHeader>
          <CardContent>
            {leadsByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={leadsByStatus} cx="50%" cy="45%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                    {leadsByStatus.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend iconSize={10} wrapperStyle={{ fontSize: "11px" }} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">No leads yet</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Leads */}
      <Card className="border">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div>
            <CardTitle className="text-base">Recent Leads</CardTitle>
            <CardDescription>Latest contact form submissions</CardDescription>
          </div>
          <a href="/admin/leads" className="flex items-center gap-1 text-xs text-primary font-medium">
            View all <ArrowUpRight className="w-3 h-3" />
          </a>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {leads?.slice(0, 5).map(lead => (
              <div key={lead.id} className="flex items-center justify-between gap-4 py-2 border-b last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-primary">{lead.name.charAt(0)}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{lead.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{lead.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[lead.status] || "bg-gray-100 text-gray-600"}`}>
                    {lead.status}
                  </span>
                  <span className="text-xs text-muted-foreground">{format(new Date(lead.createdAt), "MMM d")}</span>
                </div>
              </div>
            ))}
            {!leads?.length && <p className="text-sm text-muted-foreground text-center py-4">No leads yet</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
