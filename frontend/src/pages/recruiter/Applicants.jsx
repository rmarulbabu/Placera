import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { db } from "@/lib/mockData";
import { ArrowLeft, Search, FileText, ChevronRight, CheckSquare } from "lucide-react";
import { toast } from "sonner";

const STATUSES = ["Applied", "Under Review", "Shortlisted", "Interview", "Selected", "Rejected"];
const STATUS_TONES = {
  "Applied": "bg-muted text-muted-foreground",
  "Under Review": "bg-accent/10 text-accent border-accent/20",
  "Shortlisted": "bg-warning/10 text-warning border-warning/20",
  "Interview": "bg-warning/10 text-warning border-warning/20",
  "Selected": "bg-success/10 text-success border-success/20",
  "Rejected": "bg-destructive/10 text-destructive border-destructive/20",
};

export default function Applicants() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [apps, setApps] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState(new Set());
  const [bulkStatus, setBulkStatus] = useState("");

  useEffect(() => {
    setJob(db.getJob(jobId));
    setApps(db.getApplications().filter((a) => a.jobId === jobId));
  }, [jobId]);

  const filtered = apps.filter((a) => {
    if (statusFilter !== "All" && a.status !== statusFilter) return false;
    if (query && !a.studentName.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const updateStatus = (id, status) => {
    const app = apps.find((a) => a.id === id);
    if (!app) return;
    const history = [...(app.statusHistory || []), { status, at: new Date().toISOString() }];
    db.updateApplication(id, { status, statusHistory: history });
    db.addNotification({ id: `n_${Date.now()}`, userId: app.studentId, type: "status", message: `Your application to ${app.jobTitle} moved to ${status}.`, isRead: false, createdAt: new Date().toISOString() });
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status, statusHistory: history } : a)));
    toast.success(`${app.studentName} → ${status}`);
  };

  const toggleSelect = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const applyBulk = () => {
    if (!bulkStatus) { toast.error("Pick a status to apply"); return; }
    selected.forEach((id) => updateStatus(id, bulkStatus));
    setSelected(new Set());
    setBulkStatus("");
  };

  if (!job) return null;

  // Analytics
  const conversion = apps.length === 0 ? 0 : Math.round((apps.filter((a) => ["Shortlisted", "Interview", "Selected"].includes(a.status)).length / apps.length) * 100);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 -ml-3" data-testid="back-btn">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to dashboard
        </Button>

        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl tracking-tight font-medium">{job.title}</h1>
            <p className="text-muted-foreground mt-2">{job.companyName} · {job.location} · {apps.length} applicants</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border rounded-xl overflow-hidden mb-10">
          {[
            { label: "Total applicants", value: apps.length },
            { label: "Views", value: job.viewCount },
            { label: "Conversion", value: `${conversion}%` },
            { label: "Selected", value: apps.filter((a) => a.status === "Selected").length },
          ].map((s) => (
            <div key={s.label} className="bg-background p-6">
              <span className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">{s.label}</span>
              <div className="font-display text-3xl font-medium mt-3">{s.value}</div>
            </div>
          ))}
        </div>

        {/* Filters / bulk */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search applicants..." className="pl-9" data-testid="applicants-search" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44" data-testid="status-filter"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All statuses</SelectItem>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          {selected.size > 0 && (
            <div className="flex items-center gap-2 ml-auto" data-testid="bulk-bar">
              <span className="text-sm text-muted-foreground">{selected.size} selected</span>
              <Select value={bulkStatus} onValueChange={setBulkStatus}>
                <SelectTrigger className="w-44"><SelectValue placeholder="Bulk update to..." /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button onClick={applyBulk} data-testid="bulk-apply">Apply</Button>
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-16 text-center">
            <div className="font-display text-xl">No applicants match</div>
            <p className="text-muted-foreground mt-2">Try changing your filters.</p>
          </div>
        ) : (
          <div className="border border-border rounded-xl overflow-hidden">
            <div className="divide-y divide-border">
              {filtered.map((a) => (
                <div key={a.id} className="p-5 flex items-center gap-4 hover:bg-secondary/30 transition-colors" data-testid={`applicant-${a.id}`}>
                  <button onClick={() => toggleSelect(a.id)} className="shrink-0" aria-label="Select applicant" data-testid={`select-${a.id}`}>
                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${selected.has(a.id) ? "bg-foreground border-foreground" : "border-border"}`}>
                      {selected.has(a.id) && <CheckSquare className="w-3 h-3 text-background" />}
                    </div>
                  </button>
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={a.studentAvatar} />
                    <AvatarFallback>{a.studentName?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{a.studentName}</div>
                    <div className="text-xs text-muted-foreground truncate">Applied {new Date(a.appliedAt).toLocaleDateString()} · {a.coverNote?.slice(0, 60)}{a.coverNote?.length > 60 ? "..." : ""}</div>
                    {a.skills && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {a.skills.slice(0, 4).map((s) => <Badge key={s} variant="secondary" className="text-xs font-normal">{s}</Badge>)}
                      </div>
                    )}
                  </div>
                  <Select value={a.status} onValueChange={(v) => updateStatus(a.id, v)}>
                    <SelectTrigger className="w-40" data-testid={`status-${a.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="outline" size="sm" data-testid={`view-${a.id}`}>View <ChevronRight className="w-3.5 h-3.5 ml-1" /></Button>
                    </SheetTrigger>
                    <SheetContent className="overflow-y-auto">
                      <SheetHeader>
                        <SheetTitle>{a.studentName}</SheetTitle>
                      </SheetHeader>
                      <div className="mt-6 space-y-5">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-14 h-14">
                            <AvatarImage src={a.studentAvatar} />
                            <AvatarFallback>{a.studentName?.[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-display text-lg font-medium">{a.studentName}</div>
                            <span className={`text-xs px-2 py-0.5 rounded border ${STATUS_TONES[a.status]}`}>{a.status}</span>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground mb-2">Cover note</div>
                          <p className="text-sm text-muted-foreground">{a.coverNote || "—"}</p>
                        </div>
                        {a.skills && (
                          <div>
                            <div className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground mb-2">Skills</div>
                            <div className="flex flex-wrap gap-1.5">
                              {a.skills.map((s) => <Badge key={s} variant="secondary" className="font-normal">{s}</Badge>)}
                            </div>
                          </div>
                        )}
                        <div className="border border-border rounded-lg p-4 flex items-center justify-between">
                          <div className="flex items-center gap-2"><FileText className="w-4 h-4" /><span className="text-sm">Resume.pdf</span></div>
                          <Button variant="outline" size="sm">Preview</Button>
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
