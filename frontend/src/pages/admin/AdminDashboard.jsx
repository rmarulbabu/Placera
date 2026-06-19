import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { db } from "@/lib/mockData";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Check, X, Users, Briefcase, FileCheck, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);

  const refresh = () => {
    setUsers(db.getUsers());
    setJobs(db.getJobs());
    setApps(db.getApplications());
  };
  useEffect(() => { refresh(); }, []);

  const stats = useMemo(() => ({
    students: users.filter((u) => u.role === "student").length,
    recruiters: users.filter((u) => u.role === "recruiter").length,
    jobs: jobs.length,
    apps: apps.length,
    pendingJobs: jobs.filter((j) => j.status === "pending").length,
  }), [users, jobs, apps]);

  // Time series data (synthetic)
  const timeSeries = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000);
      return {
        day: d.toLocaleDateString(undefined, { weekday: "short" }),
        signups: 20 + Math.floor(Math.random() * 40),
        applications: 30 + Math.floor(Math.random() * 60),
        postings: 5 + Math.floor(Math.random() * 12),
      };
    });
  }, []);

  const statusBreakdown = useMemo(() => {
    const buckets = {};
    apps.forEach((a) => { buckets[a.status] = (buckets[a.status] || 0) + 1; });
    return Object.entries(buckets).map(([name, value]) => ({ name, value }));
  }, [apps]);

  const PIE_COLORS = ["hsl(var(--accent))", "hsl(var(--success))", "hsl(var(--warning))", "hsl(var(--destructive))", "hsl(var(--muted-foreground))", "hsl(var(--chart-5))"];

  const approveJob = (id) => { db.updateJob(id, { status: "approved" }); refresh(); toast.success("Job approved"); };
  const rejectJob = (id) => { db.deleteJob(id); refresh(); toast.success("Job rejected & removed"); };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight font-medium">Platform overview</h1>
          <p className="text-muted-foreground mt-2">Health of LaunchPad at a glance.</p>
        </div>

        {/* Stat grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border rounded-xl overflow-hidden mb-10">
          {[
            { label: "Students", value: stats.students, icon: Users },
            { label: "Recruiters", value: stats.recruiters, icon: Briefcase },
            { label: "Jobs posted", value: stats.jobs, icon: FileCheck },
            { label: "Applications", value: stats.apps, icon: ShieldAlert },
          ].map((s) => (
            <div key={s.label} className="bg-background p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">{s.label}</span>
                <s.icon className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="font-display text-3xl font-medium">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <div className="lg:col-span-2 border border-border rounded-xl p-6">
            <h3 className="font-display text-lg font-medium mb-1">Activity (last 7 days)</h3>
            <p className="text-sm text-muted-foreground mb-4">Signups, applications and new postings</p>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={timeSeries}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="signups" stroke="hsl(var(--accent))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="applications" stroke="hsl(var(--success))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="postings" stroke="hsl(var(--warning))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: "hsl(var(--accent))" }} /> Signups</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: "hsl(var(--success))" }} /> Applications</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: "hsl(var(--warning))" }} /> Postings</span>
            </div>
          </div>

          <div className="border border-border rounded-xl p-6">
            <h3 className="font-display text-lg font-medium mb-1">Application funnel</h3>
            <p className="text-sm text-muted-foreground mb-4">Status breakdown</p>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={statusBreakdown} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {statusBreakdown.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1 mt-2">
              {statusBreakdown.map((s, i) => (
                <div key={s.name} className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <span className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {s.name}
                  </span>
                  <span className="font-mono">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pending approvals */}
        <div className="border border-border rounded-xl overflow-hidden mb-10">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="font-display text-xl font-medium">Pending job approvals</h2>
            <Badge variant="secondary" className="font-normal">{stats.pendingJobs} pending</Badge>
          </div>
          {jobs.filter((j) => j.status === "pending").length === 0 ? (
            <div className="p-12 text-center text-sm text-muted-foreground">No pending approvals. 🎉</div>
          ) : (
            <div className="divide-y divide-border">
              {jobs.filter((j) => j.status === "pending").map((j) => (
                <div key={j.id} className="p-5 flex items-center gap-4" data-testid={`pending-${j.id}`}>
                  <img src={j.companyLogo} alt="" className="w-10 h-10 rounded-lg border border-border" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{j.title}</div>
                    <div className="text-xs text-muted-foreground">{j.companyName} · {j.location}</div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => approveJob(j.id)} data-testid={`approve-${j.id}`}>
                    <Check className="w-3.5 h-3.5 mr-1.5" /> Approve
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => rejectJob(j.id)} className="text-destructive" data-testid={`reject-${j.id}`}>
                    <X className="w-3.5 h-3.5 mr-1.5" /> Reject
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User management */}
        <div className="border border-border rounded-xl overflow-hidden">
          <div className="p-6 border-b border-border">
            <h2 className="font-display text-xl font-medium">Recent users</h2>
          </div>
          <div className="divide-y divide-border">
            {users.slice(0, 8).map((u) => (
              <div key={u.id} className="p-5 flex items-center gap-4">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={u.avatarUrl} />
                  <AvatarFallback>{u.name?.[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="font-medium">{u.name}</div>
                  <div className="text-xs text-muted-foreground">{u.email}</div>
                </div>
                <Badge variant="secondary" className="font-normal capitalize">{u.role}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
