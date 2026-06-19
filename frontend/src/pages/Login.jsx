import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Rocket, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const DEMO = [
  { label: "Student", email: "student@launchpad.dev", to: "/jobs" },
  { label: "Recruiter", email: "recruiter@launchpad.dev", to: "/recruiter" },
  { label: "Admin", email: "admin@launchpad.dev", to: "/admin" },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = login(email.trim(), password);
    setSubmitting(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(`Welcome back, ${res.user.name}`);
    if (res.user.role === "student") navigate("/jobs");
    else if (res.user.role === "recruiter") navigate("/recruiter");
    else navigate("/admin");
  };

  const quickLogin = (demoEmail) => {
    setEmail(demoEmail);
    setPassword("demo123");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-foreground text-background relative overflow-hidden">
        <Link to="/" className="flex items-center gap-2 font-display font-semibold text-lg relative z-10" data-testid="login-brand">
          <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-background text-foreground">
            <Rocket className="w-4 h-4" />
          </span>
          LaunchPad
        </Link>
        <div className="relative z-10">
          <blockquote className="font-display text-3xl tracking-tight leading-snug font-medium max-w-md">
            "LaunchPad helped me land 3 interviews in my first week. The tracker alone is worth it."
          </blockquote>
          <div className="mt-6 text-sm opacity-70">— Riya Patel, CS @ BITS Pilani</div>
        </div>
        <div className="absolute inset-0 grain opacity-30" />
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <Link to="/" className="inline-flex items-center gap-2 font-display font-semibold text-lg">
              <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-foreground text-background">
                <Rocket className="w-4 h-4" />
              </span>
              LaunchPad
            </Link>
          </div>
          <h1 className="font-display text-3xl tracking-tight font-medium">Welcome back</h1>
          <p className="text-sm text-muted-foreground mt-2">Log in to continue your journey.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4" data-testid="login-form">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@school.edu" data-testid="login-email" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" data-testid="login-password" />
            </div>
            <Button type="submit" className="w-full" disabled={submitting} data-testid="login-submit">
              {submitting ? "Signing in..." : <>Sign in <ArrowRight className="w-4 h-4 ml-2" /></>}
            </Button>
          </form>

          <div className="mt-8 border border-dashed border-border rounded-xl p-4">
            <div className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground mb-3">Demo accounts</div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO.map((d) => (
                <Button key={d.label} type="button" variant="outline" size="sm" onClick={() => quickLogin(d.email)} data-testid={`demo-${d.label.toLowerCase()}`}>
                  {d.label}
                </Button>
              ))}
            </div>
            <div className="text-xs text-muted-foreground mt-3">Password for all: <code className="font-mono">demo123</code></div>
          </div>

          <p className="text-sm text-muted-foreground mt-8 text-center">
            New here?{" "}
            <Link to="/signup" className="text-foreground font-medium hover:text-accent" data-testid="link-signup">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
