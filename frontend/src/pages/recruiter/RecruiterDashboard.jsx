import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/mockData";
import { useAuth } from "@/lib/store";
import { Plus, Users, Eye, TrendingUp, MoreVertical, ExternalLink } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);

  const refresh = () => {
    if (!user) return;
    const myJobs = db.getJobs().filter((j) => j.recruiterId === user.id);
    setJobs(myJobs);
    const myJobIds = new Set(myJobs.map((j) => j.id));
    setApps(db.getApplications().filter((a) => myJobIds.has(a.jobId)));
  };

  useEffect(() => { refresh(); }, [user]);

  const stats = useMemo(() => {
    const totalApps = apps.length;
    const pending = apps.filter((a) => ["Applied", "Under Review"].includes(a.status)).length;
    const shortlisted = apps.filter((a) => ["Shortlisted", "Interview"].includes(a.status)).length;
    const views = jobs.reduce((s, j) => s + (j.viewCount || 0), 0);
    return { totalApps, pending, shortlisted, views };
  }, [apps, jobs]);

  const deleteJob = (id) => {
    db.deleteJob(id);
    refresh();
    toast.success("Job deleted");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl tracking-tight font-medium">Recruiter dashboard</h1>
            <p className="text-muted-foreground mt-2">Welcome back, {user?.name}. Here's what's happening.</p>
          </div>
          <Button asChild data-testid="post-job-btn">
            <Link to="/recruiter/post"><Plus className="w-4 h-4 mr-2" />Post a job</Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border rounded-xl overflow-hidden mb-10">
          {[
            { label: "Active jobs", value: jobs.length, icon: TrendingUp },
            { label: "Total applications", value: stats.totalApps, icon: Users },
            { label: "Pending review", value: stats.pending, icon: Users },
            { label: "Profile views", value: stats.views, icon: Eye },
          ].map((s) => (
            <div key={s.label} className="bg-background p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">{s.label}</span>
                <s.icon className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="font-display text-3xl font-medium" data-testid={`stat-${s.label.toLowerCase().replace(/\s+/g, "-")}`}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Job list */}
        <div className="border border-border rounded-xl overflow-hidden">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h2 className="font-display text-xl font-medium">Your job postings</h2>
            <Badge variant="secondary" className="font-normal">{jobs.length} total</Badge>
          </div>
          {jobs.length === 0 ? (
            <div className="p-12 text-center">
              <div className="font-display text-lg">No postings yet</div>
              <p className="text-sm text-muted-foreground mt-2">Create your first listing and start receiving applications.</p>
              <Button asChild className="mt-6" data-testid="empty-post-job">
                <Link to="/recruiter/post">Post a job</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {jobs.map((j) => {
                const jobApps = apps.filter((a) => a.jobId === j.id);
                return (
                  <div key={j.id} className="p-6 flex items-center justify-between gap-4 hover:bg-secondary/30 transition-colors" data-testid={`job-row-${j.id}`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium truncate">{j.title}</h3>
                        <Badge variant={j.status === "approved" ? "default" : "secondary"} className="font-normal text-xs">
                          {j.status === "approved" ? "Live" : "Pending"}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1 flex items-center gap-4">
                        <span>{j.location} · {j.type}</span>
                        <span>{j.viewCount} views</span>
                        <span>{jobApps.length} applicants</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" asChild data-testid={`view-applicants-${j.id}`}>
                        <Link to={`/recruiter/applicants/${j.id}`}>
                          View applicants <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                        </Link>
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => deleteJob(j.id)} className="text-destructive" data-testid={`delete-job-${j.id}`}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
