import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapPin, Briefcase, Clock, Calendar, Eye, ArrowLeft, Bookmark, Building2 } from "lucide-react";
import { db } from "@/lib/mockData";
import { useAuth } from "@/lib/store";
import { toast } from "sonner";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [coverNote, setCoverNote] = useState("");
  const [answers, setAnswers] = useState([]);
  const [hasApplied, setHasApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const j = db.getJob(id);
    setJob(j);
    if (j) {
      setAnswers(j.screeningQuestions.map(() => ""));
      db.updateJob(id, { viewCount: (j.viewCount || 0) + 1 });
    }
    if (user) {
      const apps = db.getApplications().filter((a) => a.studentId === user.id && a.jobId === id);
      setHasApplied(apps.length > 0);
      setSaved(db.getSavedJobs(user.id).includes(id));
    }
  }, [id, user]);

  if (!job) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <h2 className="font-display text-2xl">Job not found</h2>
          <Button asChild variant="outline" className="mt-6"><Link to="/jobs">Back to jobs</Link></Button>
        </div>
      </div>
    );
  }

  const apply = () => {
    if (!coverNote.trim()) { toast.error("Please add a cover note."); return; }
    if (answers.some((a) => !a.trim())) { toast.error("Please answer all screening questions."); return; }
    const app = {
      id: `a_${Date.now()}`,
      studentId: user.id,
      studentName: user.name,
      studentAvatar: user.avatarUrl,
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.companyName,
      companyLogo: job.companyLogo,
      status: "Applied",
      coverNote,
      answers,
      appliedAt: new Date().toISOString(),
      statusHistory: [{ status: "Applied", at: new Date().toISOString() }],
      skills: db.getStudentProfile(user.id)?.skills || [],
    };
    db.addApplication(app);
    db.updateJob(job.id, { applicationCount: (job.applicationCount || 0) + 1 });
    db.addNotification({ id: `n_${Date.now()}`, userId: user.id, type: "status", message: `You applied to ${job.title} at ${job.companyName}.`, isRead: false, createdAt: new Date().toISOString() });
    db.addNotification({ id: `n_${Date.now()}_r`, userId: job.recruiterId, type: "application", message: `New applicant for ${job.title}.`, isRead: false, createdAt: new Date().toISOString() });
    setHasApplied(true);
    setOpen(false);
    toast.success("Application submitted! Track it in Applications.");
  };

  const toggleSave = () => {
    const arr = db.toggleSavedJob(user.id, job.id);
    const s = arr.includes(job.id);
    setSaved(s);
    toast.success(s ? "Saved for later" : "Removed from saved");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 lg:px-8 py-10">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 -ml-3" data-testid="back-btn">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="flex items-start gap-5">
              <img src={job.companyLogo} alt={job.companyName} className="w-16 h-16 rounded-xl border border-border" />
              <div className="flex-1">
                <div className="text-sm text-muted-foreground flex items-center gap-2"><Building2 className="w-3.5 h-3.5" />{job.companyName}</div>
                <h1 className="font-display text-3xl sm:text-4xl tracking-tight font-medium mt-1">{job.title}</h1>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{job.isRemote ? "Remote" : job.location}</span>
                  <span className="inline-flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5" />{job.type}</span>
                  <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />₹{job.stipendMin}–{job.stipendMax}k/mo</span>
                  <span className="inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Apply by {new Date(job.deadline).toLocaleDateString()}</span>
                  <span className="inline-flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" />{job.viewCount} views</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-6">
              {job.skillsRequired.map((s) => <Badge key={s} variant="secondary" className="font-normal">{s}</Badge>)}
            </div>

            <div className="mt-10">
              <h2 className="font-display text-xl font-medium">About the role</h2>
              <div className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">{job.description}</div>
            </div>

            <div className="mt-10">
              <h2 className="font-display text-xl font-medium">Screening questions</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground list-disc list-inside">
                {job.screeningQuestions.map((q, i) => <li key={i}>{q}</li>)}
              </ul>
            </div>
          </div>

          <aside className="lg:col-span-1">
            <div className="border border-border rounded-xl p-6 sticky top-24">
              <div className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">Ready to apply?</div>
              <div className="mt-3 font-display text-2xl">₹{job.stipendMin}–{job.stipendMax}k<span className="text-base text-muted-foreground">/mo</span></div>
              <div className="text-sm text-muted-foreground mt-1">{job.applicationCount || 0} applicants so far</div>

              {hasApplied ? (
                <div className="mt-6 p-4 rounded-md border border-success/30 bg-success/5 text-success text-sm" data-testid="applied-banner">
                  ✓ You've applied. Track it in Applications.
                </div>
              ) : (
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full mt-6" size="lg" data-testid="apply-btn">Apply now</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Apply to {job.title}</DialogTitle>
                      <DialogDescription>One last step. Make it count.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-2 max-h-[60vh] overflow-y-auto pr-2">
                      <div className="space-y-2">
                        <Label>Cover note</Label>
                        <Textarea value={coverNote} onChange={(e) => setCoverNote(e.target.value)} placeholder="Why are you a great fit?" rows={4} data-testid="cover-note" />
                      </div>
                      {job.screeningQuestions.map((q, i) => (
                        <div key={i} className="space-y-2">
                          <Label>{q}</Label>
                          <Textarea value={answers[i]} onChange={(e) => { const a = [...answers]; a[i] = e.target.value; setAnswers(a); }} rows={3} data-testid={`screening-${i}`} />
                        </div>
                      ))}
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setOpen(false)} data-testid="cancel-apply">Cancel</Button>
                      <Button onClick={apply} data-testid="submit-apply">Submit application</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}

              <Button variant="outline" className="w-full mt-3" onClick={toggleSave} data-testid="save-btn">
                <Bookmark className={`w-4 h-4 mr-2 ${saved ? "fill-foreground" : ""}`} />
                {saved ? "Saved" : "Save for later"}
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
