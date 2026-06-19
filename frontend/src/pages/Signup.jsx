import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Rocket, ArrowRight, GraduationCap, Building2 } from "lucide-react";
import { toast } from "sonner";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("student");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    const res = signup({ ...form, role });
    setSubmitting(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(`Welcome to LaunchPad, ${res.user.name}!`);
    navigate(role === "student" ? "/jobs" : role === "recruiter" ? "/recruiter" : "/admin");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 sm:p-12 bg-background">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 font-display font-semibold text-lg mb-10" data-testid="signup-brand">
          <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-foreground text-background">
            <Rocket className="w-4 h-4" />
          </span>
          LaunchPad
        </Link>

        <h1 className="font-display text-3xl tracking-tight font-medium">Create your account</h1>
        <p className="text-sm text-muted-foreground mt-2">It takes less than a minute. No credit card needed.</p>

        <div className="mt-8 grid grid-cols-2 gap-3" data-testid="role-selector">
          {[
            { id: "student", label: "I'm a student", icon: GraduationCap, desc: "Find internships" },
            { id: "recruiter", label: "I'm hiring", icon: Building2, desc: "Post & track applicants" },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRole(r.id)}
              className={`text-left p-4 rounded-xl border transition-all ${role === r.id ? "border-foreground bg-secondary" : "border-border hover:border-foreground/40"}`}
              data-testid={`role-${r.id}`}
            >
              <r.icon className="w-5 h-5 mb-2" />
              <div className="font-medium text-sm">{r.label}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{r.desc}</div>
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4" data-testid="signup-form">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Cooper" data-testid="signup-name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@school.edu" data-testid="signup-email" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" data-testid="signup-password" />
          </div>
          <Button type="submit" className="w-full" disabled={submitting} data-testid="signup-submit">
            {submitting ? "Creating account..." : <>Create account <ArrowRight className="w-4 h-4 ml-2" /></>}
          </Button>
        </form>

        <p className="text-sm text-muted-foreground mt-8 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-foreground font-medium hover:text-accent" data-testid="link-login">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
