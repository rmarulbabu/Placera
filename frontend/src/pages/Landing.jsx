import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Target, Users, BarChart3, Shield, Zap, Check } from "lucide-react";

const FEATURES = [
  { icon: Target, title: "Smart matching", body: "Skill-aware filters surface internships that actually fit your profile — no more endless scrolling." },
  { icon: BarChart3, title: "Kanban tracker", body: "Watch every application move from Applied → Selected with a tracker recruiters can update in real time." },
  { icon: Users, title: "ATS for recruiters", body: "Filter, shortlist, and message candidates from a single, blazing-fast dashboard." },
  { icon: Shield, title: "Verified companies", body: "Every recruiter is admin-approved. No ghost listings, no spam — only roles worth your time." },
  { icon: Sparkles, title: "Profile strength meter", body: "Get nudged toward the next high-impact field to fill, with actionable scoring." },
  { icon: Zap, title: "Built for speed", body: "Sub-100ms search, skeleton loaders, and keyboard nav. It just feels right." },
];

const STATS = [
  { value: "12,400+", label: "active students" },
  { value: "820", label: "verified recruiters" },
  { value: "3,100", label: "open roles" },
  { value: "94%", label: "match satisfaction" },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar variant="marketing" />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grain opacity-50 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-24 lg:pt-28 lg:pb-32 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 stagger-in">
              <Badge variant="secondary" className="mb-6 font-normal" data-testid="hero-badge">
                <span className="w-1.5 h-1.5 rounded-full bg-success mr-2 inline-block" />
                AI-powered career platform · now in early access
              </Badge>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tighter leading-[1.05]">
                Placera —<br />
                The smarter way to<br />
                <span className="text-accent">discover internships,<br />placements & careers.</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
                Placera connects students, recruiters, and opportunities through AI-powered matching,
                intelligent career insights, and a modern hiring experience.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Button size="lg" asChild data-testid="hero-cta-primary">
                  <Link to="/signup">Start Your Career Journey <ArrowRight className="w-4 h-4 ml-2" /></Link>
                </Button>
                <Button size="lg" variant="outline" asChild data-testid="hero-cta-secondary">
                  <Link to="/login">Explore Placera</Link>
                </Button>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2"><Check className="w-4 h-4 text-success" /> No credit card</span>
                <span className="inline-flex items-center gap-2"><Check className="w-4 h-4 text-success" /> 1-min signup</span>
              </div>
            </div>

            <div className="lg:col-span-5 stagger-in" style={{ animationDelay: "120ms" }}>
              <div className="relative">
                <div className="absolute -inset-4 bg-accent/10 rounded-3xl blur-2xl" />
                <div className="relative border border-border rounded-2xl bg-card p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono text-muted-foreground">application_tracker</span>
                    <span className="flex gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-muted" />
                      <span className="w-2 h-2 rounded-full bg-muted" />
                      <span className="w-2 h-2 rounded-full bg-accent" />
                    </span>
                  </div>
                  {[
                    { co: "Nimbus Labs", role: "Frontend Intern", status: "Shortlisted", tone: "bg-accent/10 text-accent border-accent/20" },
                    { co: "Quanta Cloud", role: "Backend Intern", status: "Interview", tone: "bg-warning/10 text-warning border-warning/20" },
                    { co: "Helix Health", role: "Design Intern", status: "Selected", tone: "bg-success/10 text-success border-success/20" },
                  ].map((row, i) => (
                    <div key={i} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                      <div>
                        <div className="text-sm font-medium">{row.role}</div>
                        <div className="text-xs text-muted-foreground">{row.co}</div>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-md border ${row.tone}`}>{row.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s) => (
            <div key={s.label} className="text-center md:text-left">
              <div className="font-display text-3xl md:text-4xl font-medium tracking-tight">{s.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-6 lg:px-8 py-24">
        <div className="max-w-2xl mb-16">
          <span className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">Why Placera</span>
          <h2 className="font-display text-3xl sm:text-4xl mt-3 tracking-tight font-medium">
            An AI-powered ecosystem for ambitious careers.
          </h2>
          <p className="text-muted-foreground mt-3 max-w-xl">
            Placera helps students discover opportunities, improve employability, and get hired faster — while giving recruiters a modern, intelligent hiring experience.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden border border-border">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-background p-8 hover:bg-secondary/40 transition-colors" data-testid={`feature-${f.title.toLowerCase().replace(/\s+/g, "-")}`}>
              <div className="w-10 h-10 rounded-lg border border-border bg-card flex items-center justify-center mb-5">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-medium tracking-tight">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-border bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <span className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">How it works</span>
              <h2 className="font-display text-3xl sm:text-4xl mt-3 tracking-tight font-medium">From signup to selected in three steps.</h2>
            </div>
            <div className="lg:col-span-8 space-y-px bg-border border border-border rounded-xl overflow-hidden">
              {[
                { n: "01", t: "Build a profile that sells you", b: "Tag your skills, upload your resume, link your projects. The strength meter tells you exactly what to fix." },
                { n: "02", t: "Apply with one click", b: "Personalised cover notes, screening questions answered once, and saved for later — no friction." },
                { n: "03", t: "Track every stage live", b: "From Applied to Selected — your Kanban updates in real time as recruiters move you forward." },
              ].map((step) => (
                <div key={step.n} className="bg-background p-8 flex gap-6 items-start">
                  <span className="font-mono text-xs text-muted-foreground mt-1">{step.n}</span>
                  <div>
                    <h3 className="font-display text-xl font-medium tracking-tight">{step.t}</h3>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{step.b}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 lg:px-8 py-24">
        <div className="border border-border rounded-2xl bg-card p-10 md:p-16 text-center">
          <h2 className="font-display text-4xl sm:text-5xl tracking-tighter font-medium max-w-2xl mx-auto">
            Stop hunting. Start landing.
          </h2>
          <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
            Join thousands of students and recruiters already using Placera. Free forever for students.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild data-testid="cta-bottom-signup">
              <Link to="/signup">Get Started with Placera <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
            <Button size="lg" variant="outline" asChild data-testid="cta-bottom-recruiter">
              <Link to="/signup">I'm a recruiter</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div>© {new Date().getFullYear()} Placera. AI-powered careers for ambitious students.</div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
