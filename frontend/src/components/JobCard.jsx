import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, MapPin, Clock, Briefcase } from "lucide-react";
import { db } from "@/lib/mockData";
import { useAuth } from "@/lib/store";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function JobCard({ job }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) setSaved(db.getSavedJobs(user.id).includes(job.id));
  }, [user, job.id]);

  const toggleSave = (e) => {
    e.preventDefault();
    if (!user) return;
    const arr = db.toggleSavedJob(user.id, job.id);
    const s = arr.includes(job.id);
    setSaved(s);
    toast.success(s ? "Saved for later" : "Removed from saved");
  };

  const daysAgo = Math.floor((Date.now() - new Date(job.createdAt).getTime()) / 86400000);

  return (
    <Link to={`/jobs/${job.id}`} className="block group" data-testid={`job-card-${job.id}`}>
      <div className="border border-border rounded-xl p-6 bg-card hover-lift group-hover:border-foreground/30">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <img src={job.companyLogo} alt={job.companyName} className="w-12 h-12 rounded-lg border border-border bg-secondary shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <span className="font-medium text-foreground">{job.companyName}</span>
                <span>·</span>
                <span>{daysAgo === 0 ? "Today" : `${daysAgo}d ago`}</span>
              </div>
              <h3 className="font-display text-lg font-medium tracking-tight truncate group-hover:text-accent transition-colors">
                {job.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{job.isRemote ? "Remote" : job.location}</span>
                <span className="inline-flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5" />{job.type}</span>
                <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />₹{job.stipendMin}–{job.stipendMax}k/mo</span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={toggleSave} aria-label="Save job" data-testid={`save-job-${job.id}`}>
            <Bookmark className={`w-4 h-4 ${saved ? "fill-foreground" : ""}`} />
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-4">
          {job.skillsRequired.slice(0, 5).map((s) => (
            <Badge key={s} variant="secondary" className="font-normal">{s}</Badge>
          ))}
        </div>
      </div>
    </Link>
  );
}
