import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/mockData";
import { useAuth } from "@/lib/store";
import { GripVertical } from "lucide-react";
import { toast } from "sonner";

const COLUMNS = [
  { id: "Applied", color: "bg-muted text-muted-foreground" },
  { id: "Under Review", color: "bg-accent/10 text-accent border-accent/20" },
  { id: "Shortlisted", color: "bg-warning/10 text-warning border-warning/20" },
  { id: "Interview", color: "bg-warning/10 text-warning border-warning/20" },
  { id: "Selected", color: "bg-success/10 text-success border-success/20" },
  { id: "Rejected", color: "bg-destructive/10 text-destructive border-destructive/20" },
];

export default function Applications() {
  const { user } = useAuth();
  const [apps, setApps] = useState([]);
  const [draggingId, setDraggingId] = useState(null);

  useEffect(() => {
    if (user) setApps(db.getApplications().filter((a) => a.studentId === user.id));
  }, [user]);

  const onDragStart = (id) => setDraggingId(id);
  const onDropTo = (status) => {
    if (!draggingId) return;
    const app = apps.find((a) => a.id === draggingId);
    if (!app || app.status === status) { setDraggingId(null); return; }
    const updated = { ...app, status, statusHistory: [...(app.statusHistory || []), { status, at: new Date().toISOString() }] };
    db.updateApplication(app.id, { status, statusHistory: updated.statusHistory });
    setApps((prev) => prev.map((a) => (a.id === app.id ? updated : a)));
    setDraggingId(null);
    toast.success(`Moved to ${status}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight font-medium">Your applications</h1>
          <p className="text-muted-foreground mt-2">Drag a card across columns to update its status. {apps.length} total.</p>
        </div>

        {apps.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl p-16 text-center">
            <div className="font-display text-xl">No applications yet</div>
            <p className="text-muted-foreground mt-2">Start applying to roles that match your skills.</p>
            <Button asChild className="mt-6" data-testid="empty-browse">
              <Link to="/jobs">Browse jobs</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {COLUMNS.map((col) => {
              const items = apps.filter((a) => a.status === col.id);
              return (
                <div
                  key={col.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => onDropTo(col.id)}
                  className="border border-border rounded-xl bg-secondary/30 p-3 min-h-[400px]"
                  data-testid={`column-${col.id.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <div className="flex items-center justify-between px-1 mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded border ${col.color}`}>{col.id}</span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">{items.length}</span>
                  </div>
                  <div className="space-y-2">
                    {items.map((app) => (
                      <div
                        key={app.id}
                        draggable
                        onDragStart={() => onDragStart(app.id)}
                        className="group bg-card border border-border rounded-lg p-3 cursor-grab active:cursor-grabbing hover-lift hover:border-foreground/30"
                        data-testid={`app-card-${app.id}`}
                      >
                        <div className="flex items-start gap-2">
                          <GripVertical className="w-3.5 h-3.5 text-muted-foreground mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5">
                              <img src={app.companyLogo} alt="" className="w-5 h-5 rounded border border-border" />
                              <span className="text-xs text-muted-foreground truncate">{app.companyName}</span>
                            </div>
                            <div className="text-sm font-medium leading-tight">{app.jobTitle}</div>
                            <div className="text-xs text-muted-foreground mt-1.5">
                              Applied {new Date(app.appliedAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    {items.length === 0 && <div className="text-xs text-muted-foreground text-center py-4">Drop here</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
