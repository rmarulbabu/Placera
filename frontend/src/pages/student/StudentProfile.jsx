import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { db, SKILL_OPTIONS } from "@/lib/mockData";
import { useAuth } from "@/lib/store";
import { Plus, Upload, X, Github, Linkedin, Globe } from "lucide-react";
import { toast } from "sonner";

export default function StudentProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [skillInput, setSkillInput] = useState("");

  useEffect(() => {
    if (user) setProfile(db.getStudentProfile(user.id) || { userId: user.id, bio: "", skills: [], education: [], experience: [], links: {}, profileCompletion: 20 });
  }, [user]);

  if (!profile) return null;

  const updateProfile = (patch) => {
    const next = { ...profile, ...patch };
    next.profileCompletion = computeCompletion(next);
    setProfile(next);
  };

  const save = () => {
    db.upsertStudentProfile(profile);
    toast.success("Profile saved");
  };

  const addSkill = (s) => {
    const t = (s || skillInput).trim();
    if (!t || profile.skills.includes(t)) { setSkillInput(""); return; }
    updateProfile({ skills: [...profile.skills, t] });
    setSkillInput("");
  };

  const removeSkill = (s) => updateProfile({ skills: profile.skills.filter((x) => x !== s) });

  const addEducation = () => updateProfile({ education: [...profile.education, { school: "", degree: "", start: "", end: "" }] });
  const updateEducation = (i, patch) => {
    const ed = [...profile.education]; ed[i] = { ...ed[i], ...patch };
    updateProfile({ education: ed });
  };
  const removeEducation = (i) => updateProfile({ education: profile.education.filter((_, idx) => idx !== i) });

  const addExperience = () => updateProfile({ experience: [...profile.experience, { company: "", role: "", start: "", end: "", summary: "" }] });
  const updateExperience = (i, patch) => {
    const ex = [...profile.experience]; ex[i] = { ...ex[i], ...patch };
    updateProfile({ experience: ex });
  };
  const removeExperience = (i) => updateProfile({ experience: profile.experience.filter((_, idx) => idx !== i) });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <aside className="lg:col-span-1 lg:sticky lg:top-24 lg:self-start space-y-6">
            <div className="border border-border rounded-xl p-6">
              <div className="flex flex-col items-center text-center">
                <Avatar className="w-20 h-20 mb-3">
                  <AvatarImage src={user.avatarUrl} />
                  <AvatarFallback>{user.name?.[0]}</AvatarFallback>
                </Avatar>
                <div className="font-display text-xl font-medium">{user.name}</div>
                <div className="text-sm text-muted-foreground">{user.email}</div>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">Profile strength</span>
                  <span className="text-sm font-mono">{profile.profileCompletion}%</span>
                </div>
                <Progress value={profile.profileCompletion} data-testid="profile-strength" />
                <p className="text-xs text-muted-foreground mt-3">
                  {profile.profileCompletion < 50 ? "Add skills & education to boost matches." : profile.profileCompletion < 90 ? "Almost there — add experience and links." : "Looking sharp. Recruiters will notice."}
                </p>
              </div>
            </div>

            <Button onClick={save} className="w-full" data-testid="save-profile">Save changes</Button>
          </aside>

          <main className="lg:col-span-2 space-y-8">
            {/* Bio */}
            <section className="border border-border rounded-xl p-6">
              <h2 className="font-display text-xl font-medium mb-4">About you</h2>
              <Textarea value={profile.bio} onChange={(e) => updateProfile({ bio: e.target.value })} rows={4} placeholder="Write a short intro that hooks recruiters." data-testid="bio-input" />
            </section>

            {/* Skills */}
            <section className="border border-border rounded-xl p-6">
              <h2 className="font-display text-xl font-medium mb-4">Skills</h2>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {profile.skills.map((s) => (
                  <Badge key={s} variant="secondary" className="gap-1 pr-1 font-normal" data-testid={`skill-tag-${s}`}>
                    {s}
                    <button onClick={() => removeSkill(s)} className="hover:bg-background rounded p-0.5"><X className="w-3 h-3" /></button>
                  </Badge>
                ))}
                {profile.skills.length === 0 && <span className="text-sm text-muted-foreground">No skills added yet.</span>}
              </div>
              <div className="flex gap-2">
                <Input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())} placeholder="Type a skill and press Enter" data-testid="skill-input" />
                <Button onClick={() => addSkill()} variant="outline" data-testid="add-skill">Add</Button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {SKILL_OPTIONS.filter((s) => !profile.skills.includes(s)).slice(0, 8).map((s) => (
                  <button key={s} onClick={() => addSkill(s)} className="text-xs px-2.5 py-1 rounded-md border border-dashed border-border hover:border-foreground/40 text-muted-foreground hover:text-foreground" data-testid={`suggest-${s}`}>+ {s}</button>
                ))}
              </div>
            </section>

            {/* Education */}
            <section className="border border-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-medium">Education</h2>
                <Button variant="outline" size="sm" onClick={addEducation} data-testid="add-education"><Plus className="w-4 h-4 mr-1" /> Add</Button>
              </div>
              {profile.education.length === 0 && <p className="text-sm text-muted-foreground">No education added yet.</p>}
              <div className="space-y-4">
                {profile.education.map((ed, i) => (
                  <div key={i} className="border border-border rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-3 relative">
                    <button onClick={() => removeEducation(i)} className="absolute top-2 right-2 text-muted-foreground hover:text-destructive" aria-label="Remove"><X className="w-4 h-4" /></button>
                    <div className="space-y-1.5"><Label className="text-xs">School</Label><Input value={ed.school} onChange={(e) => updateEducation(i, { school: e.target.value })} /></div>
                    <div className="space-y-1.5"><Label className="text-xs">Degree</Label><Input value={ed.degree} onChange={(e) => updateEducation(i, { degree: e.target.value })} /></div>
                    <div className="space-y-1.5"><Label className="text-xs">Start</Label><Input value={ed.start} onChange={(e) => updateEducation(i, { start: e.target.value })} placeholder="2022" /></div>
                    <div className="space-y-1.5"><Label className="text-xs">End</Label><Input value={ed.end} onChange={(e) => updateEducation(i, { end: e.target.value })} placeholder="2026" /></div>
                  </div>
                ))}
              </div>
            </section>

            {/* Experience */}
            <section className="border border-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-medium">Experience</h2>
                <Button variant="outline" size="sm" onClick={addExperience} data-testid="add-experience"><Plus className="w-4 h-4 mr-1" /> Add</Button>
              </div>
              {profile.experience.length === 0 && <p className="text-sm text-muted-foreground">No experience yet — that's okay.</p>}
              <div className="space-y-4">
                {profile.experience.map((ex, i) => (
                  <div key={i} className="border border-border rounded-lg p-4 space-y-3 relative">
                    <button onClick={() => removeExperience(i)} className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"><X className="w-4 h-4" /></button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-1.5"><Label className="text-xs">Company</Label><Input value={ex.company} onChange={(e) => updateExperience(i, { company: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label className="text-xs">Role</Label><Input value={ex.role} onChange={(e) => updateExperience(i, { role: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label className="text-xs">Start</Label><Input value={ex.start} onChange={(e) => updateExperience(i, { start: e.target.value })} placeholder="May 2024" /></div>
                      <div className="space-y-1.5"><Label className="text-xs">End</Label><Input value={ex.end} onChange={(e) => updateExperience(i, { end: e.target.value })} placeholder="Aug 2024" /></div>
                    </div>
                    <div className="space-y-1.5"><Label className="text-xs">Summary</Label><Textarea value={ex.summary} onChange={(e) => updateExperience(i, { summary: e.target.value })} rows={2} /></div>
                  </div>
                ))}
              </div>
            </section>

            {/* Links & resume */}
            <section className="border border-border rounded-xl p-6">
              <h2 className="font-display text-xl font-medium mb-4">Links & resume</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs flex items-center gap-1.5"><Github className="w-3.5 h-3.5" /> GitHub</Label>
                  <Input value={profile.links?.github || ""} onChange={(e) => updateProfile({ links: { ...profile.links, github: e.target.value } })} placeholder="github.com/you" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs flex items-center gap-1.5"><Linkedin className="w-3.5 h-3.5" /> LinkedIn</Label>
                  <Input value={profile.links?.linkedin || ""} onChange={(e) => updateProfile({ links: { ...profile.links, linkedin: e.target.value } })} placeholder="linkedin.com/in/you" />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Label className="text-xs flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Portfolio</Label>
                  <Input value={profile.links?.portfolio || ""} onChange={(e) => updateProfile({ links: { ...profile.links, portfolio: e.target.value } })} placeholder="your.site" />
                </div>
              </div>
              <div className="mt-6 border border-dashed border-border rounded-lg p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md border border-border bg-secondary flex items-center justify-center"><Upload className="w-4 h-4" /></div>
                  <div>
                    <div className="text-sm font-medium">{profile.resumeUrl || "No resume uploaded"}</div>
                    <div className="text-xs text-muted-foreground">PDF, up to 5MB</div>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => { updateProfile({ resumeUrl: "resume_v2.pdf" }); toast.success("Resume uploaded (mock)"); }} data-testid="upload-resume">Upload</Button>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}

function computeCompletion(p) {
  let score = 10;
  if (p.bio?.length > 20) score += 15;
  if (p.skills?.length >= 3) score += 20;
  if (p.education?.length >= 1) score += 15;
  if (p.experience?.length >= 1) score += 15;
  if (p.resumeUrl) score += 15;
  if (p.links?.github || p.links?.linkedin || p.links?.portfolio) score += 10;
  return Math.min(100, score);
}
