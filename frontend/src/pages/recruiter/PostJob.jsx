import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { db, SKILL_OPTIONS } from "@/lib/mockData";
import { useAuth } from "@/lib/store";
import { ArrowLeft, ArrowRight, Check, X, Plus } from "lucide-react";
import { toast } from "sonner";

const STEPS = [
  { id: 1, label: "Role" },
  { id: 2, label: "Details" },
  { id: 3, label: "Screening" },
  { id: 4, label: "Review" },
];

export default function PostJob() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: "",
    type: "Internship",
    location: "Bangalore, IN",
    isRemote: false,
    stipendMin: 30,
    stipendMax: 60,
    description: "",
    skillsRequired: [],
    deadline: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
    screeningQuestions: ["Why are you interested in this role?"],
  });
  const [skillInput, setSkillInput] = useState("");

  const update = (patch) => setForm((p) => ({ ...p, ...patch }));

  const addSkill = (s) => {
    const t = (s || skillInput).trim();
    if (!t || form.skillsRequired.includes(t)) { setSkillInput(""); return; }
    update({ skillsRequired: [...form.skillsRequired, t] });
    setSkillInput("");
  };
  const removeSkill = (s) => update({ skillsRequired: form.skillsRequired.filter((x) => x !== s) });

  const addQuestion = () => update({ screeningQuestions: [...form.screeningQuestions, ""] });
  const updateQuestion = (i, v) => { const q = [...form.screeningQuestions]; q[i] = v; update({ screeningQuestions: q }); };
  const removeQuestion = (i) => update({ screeningQuestions: form.screeningQuestions.filter((_, idx) => idx !== i) });

  const validate = () => {
    if (step === 1 && (!form.title.trim() || !form.location.trim())) { toast.error("Title and location are required."); return false; }
    if (step === 2 && (!form.description.trim() || form.skillsRequired.length === 0)) { toast.error("Description and at least one skill are required."); return false; }
    return true;
  };

  const next = () => { if (validate()) setStep((s) => Math.min(4, s + 1)); };
  const prev = () => setStep((s) => Math.max(1, s - 1));

  const submit = () => {
    const recruiterProfile = db.getRecruiterProfile(user.id) || {};
    const job = {
      id: `j_${Date.now()}`,
      recruiterId: user.id,
      title: form.title,
      companyName: recruiterProfile.companyName || user.name + "'s Company",
      companyLogo: recruiterProfile.logoUrl || `https://api.dicebear.com/7.x/shapes/svg?seed=${user.id}`,
      description: form.description,
      type: form.type,
      location: form.location,
      isRemote: form.isRemote,
      stipendMin: Number(form.stipendMin),
      stipendMax: Number(form.stipendMax),
      skillsRequired: form.skillsRequired,
      deadline: new Date(form.deadline).toISOString(),
      status: "approved",
      screeningQuestions: form.screeningQuestions.filter((q) => q.trim()),
      viewCount: 0,
      applicationCount: 0,
      createdAt: new Date().toISOString(),
    };
    db.addJob(job);
    toast.success("Job posted! It's now live.");
    navigate("/recruiter");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 lg:px-8 py-10">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 -ml-3" data-testid="back-btn">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>

        <h1 className="font-display text-3xl sm:text-4xl tracking-tight font-medium">Post a new job</h1>
        <p className="text-muted-foreground mt-2">Walk through 4 quick steps. Takes about 2 minutes.</p>

        {/* Stepper */}
        <div className="mt-8 flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-mono ${step >= s.id ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground"}`}>
                {step > s.id ? <Check className="w-3.5 h-3.5" /> : s.id}
              </div>
              <span className={`text-sm ${step === s.id ? "text-foreground font-medium" : "text-muted-foreground"}`}>{s.label}</span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-px ${step > s.id ? "bg-foreground" : "bg-border"}`} />}
            </div>
          ))}
        </div>

        <div className="mt-10 border border-border rounded-xl p-8">
          {step === 1 && (
            <div className="space-y-5" data-testid="step-1">
              <div className="space-y-2"><Label>Role title</Label><Input value={form.title} onChange={(e) => update({ title: e.target.value })} placeholder="e.g. Frontend Engineer Intern" data-testid="job-title" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={form.type} onValueChange={(v) => update({ type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Internship">Internship</SelectItem>
                      <SelectItem value="Full-time">Full-time</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Location</Label><Input value={form.location} onChange={(e) => update({ location: e.target.value })} /></div>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="remote" checked={form.isRemote} onCheckedChange={(v) => update({ isRemote: !!v })} data-testid="job-remote" />
                <Label htmlFor="remote" className="font-normal cursor-pointer">Remote-friendly</Label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Stipend min (₹k/mo)</Label><Input type="number" value={form.stipendMin} onChange={(e) => update({ stipendMin: e.target.value })} /></div>
                <div className="space-y-2"><Label>Stipend max (₹k/mo)</Label><Input type="number" value={form.stipendMax} onChange={(e) => update({ stipendMax: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Application deadline</Label><Input type="date" value={form.deadline} onChange={(e) => update({ deadline: e.target.value })} /></div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5" data-testid="step-2">
              <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => update({ description: e.target.value })} rows={8} placeholder="Describe the role, responsibilities, and what success looks like." data-testid="job-description" /></div>
              <div className="space-y-2">
                <Label>Required skills</Label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {form.skillsRequired.map((s) => (
                    <Badge key={s} variant="secondary" className="gap-1 pr-1 font-normal">
                      {s}<button onClick={() => removeSkill(s)}><X className="w-3 h-3" /></button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())} placeholder="Add a skill and press Enter" data-testid="job-skill-input" />
                  <Button variant="outline" onClick={() => addSkill()}>Add</Button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SKILL_OPTIONS.filter((s) => !form.skillsRequired.includes(s)).slice(0, 8).map((s) => (
                    <button key={s} onClick={() => addSkill(s)} className="text-xs px-2.5 py-1 rounded-md border border-dashed border-border hover:border-foreground/40 text-muted-foreground hover:text-foreground">+ {s}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5" data-testid="step-3">
              <Label>Screening questions (asked at apply time)</Label>
              {form.screeningQuestions.map((q, i) => (
                <div key={i} className="flex gap-2">
                  <Input value={q} onChange={(e) => updateQuestion(i, e.target.value)} placeholder="e.g. What excites you about this role?" data-testid={`q-${i}`} />
                  <Button variant="outline" size="icon" onClick={() => removeQuestion(i)}><X className="w-4 h-4" /></Button>
                </div>
              ))}
              <Button variant="outline" onClick={addQuestion} data-testid="add-question"><Plus className="w-4 h-4 mr-2" />Add question</Button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4" data-testid="step-4">
              <h3 className="font-display text-xl">Review your posting</h3>
              <div className="border border-border rounded-lg p-5 space-y-3 text-sm">
                <div><span className="text-muted-foreground">Title:</span> <span className="font-medium">{form.title}</span></div>
                <div><span className="text-muted-foreground">Type:</span> {form.type} · {form.isRemote ? "Remote" : form.location}</div>
                <div><span className="text-muted-foreground">Stipend:</span> ₹{form.stipendMin}–{form.stipendMax}k/mo</div>
                <div><span className="text-muted-foreground">Deadline:</span> {new Date(form.deadline).toLocaleDateString()}</div>
                <div><span className="text-muted-foreground">Skills:</span> {form.skillsRequired.join(", ") || "—"}</div>
                <div><span className="text-muted-foreground">Description:</span> <p className="mt-1 whitespace-pre-line">{form.description}</p></div>
                <div><span className="text-muted-foreground">Questions:</span> <ul className="list-disc list-inside mt-1">{form.screeningQuestions.filter((q) => q.trim()).map((q, i) => <li key={i}>{q}</li>)}</ul></div>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-8">
            <Button variant="outline" onClick={prev} disabled={step === 1} data-testid="prev-step">Back</Button>
            {step < 4 ? (
              <Button onClick={next} data-testid="next-step">Continue <ArrowRight className="w-4 h-4 ml-2" /></Button>
            ) : (
              <Button onClick={submit} data-testid="publish-job">Publish job</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
