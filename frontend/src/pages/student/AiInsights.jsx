import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/store";
import { Sparkles, Target, TrendingUp, MessageSquare, Send, Bot, Globe } from "lucide-react";

function Portfolio() {
  const [url, setUrl] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const run = async () => {
    if (!url.trim()) { toast.error("Enter a URL"); return; }
    const u = url.startsWith("http") ? url : `https://${url}`;
    setLoading(true); setData(null);
    try { setData(await apiFetch("/ai/portfolio", { method: "POST", body: JSON.stringify({ url: u }) })); }
    catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };
  return (
    <div className="space-y-6" data-testid="ai-portfolio">
      <div className="flex gap-2">
        <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="your-portfolio.com" data-testid="portfolio-url" />
        <Button onClick={run} disabled={loading} data-testid="run-portfolio"><Sparkles className="w-4 h-4 mr-2" />{loading ? "Analyzing..." : "Analyze"}</Button>
      </div>
      {loading && <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4,5,6,7].map(i=><Skeleton key={i} className="h-32 rounded-xl"/>)}</div>}
      {data?.error && <div className="border border-destructive/30 bg-destructive/5 text-destructive rounded-xl p-4 text-sm">{data.error}</div>}
      {data && !data.error && (<>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <ScoreCard label="Overall" value={data.overall} />
          <ScoreCard label="Performance" value={data.performance} />
          <ScoreCard label="SEO" value={data.seo} />
          <ScoreCard label="Accessibility" value={data.accessibility} />
          <ScoreCard label="Mobile" value={data.mobile} />
          <ScoreCard label="UI/UX" value={data.uiux} />
          <ScoreCard label="Projects" value={data.projectQuality} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[["Strengths", data.strengths, "text-success"], ["Issues", data.issues, "text-destructive"], ["Recommendations", data.recommendations, "text-accent"]].map(([t, arr, c]) => (
            <div key={t} className="border border-border rounded-xl p-5">
              <div className={`text-xs tracking-[0.2em] uppercase font-semibold ${c}`}>{t}</div>
              <ul className="mt-3 space-y-1.5 text-sm">{(arr||[]).map((x,i)=><li key={i}>• {x}</li>)}</ul>
            </div>
          ))}
        </div>
      </>)}
    </div>
  );
}
import { toast } from "sonner";

function ScoreCard({ label, value, tone = "accent" }) {
  return (
    <div className="border border-border rounded-xl p-5">
      <div className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">{label}</div>
      <div className="font-display text-3xl font-medium mt-2">{value ?? "—"}<span className="text-base text-muted-foreground">/100</span></div>
      <Progress value={value || 0} className="mt-3" />
    </div>
  );
}

function Readiness() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const run = async () => {
    setLoading(true);
    try { setData(await apiFetch("/ai/readiness")); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };
  return (
    <div className="space-y-6" data-testid="ai-readiness">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">Get a multi-axis assessment of your placement readiness with personalized improvements.</p>
        <Button onClick={run} disabled={loading} data-testid="run-readiness"><Sparkles className="w-4 h-4 mr-2" />{loading ? "Analyzing..." : data ? "Re-run" : "Analyze me"}</Button>
      </div>
      {loading && <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>}
      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <ScoreCard label="Overall" value={data.overall} />
            <ScoreCard label="Technical" value={data.technical} />
            <ScoreCard label="Communication" value={data.communication} />
            <ScoreCard label="Resume Quality" value={data.resumeQuality} />
            <ScoreCard label="Placement Prob." value={data.placementProbability} />
          </div>
          <div className="border border-border rounded-xl p-6">
            <div className="font-display text-lg font-medium mb-3">Personalized suggestions</div>
            <ul className="space-y-2">
              {(data.suggestions || []).map((s, i) => (
                <li key={i} className="text-sm flex gap-3"><span className="text-accent font-mono text-xs mt-1">{String(i+1).padStart(2, "0")}</span><span>{s}</span></li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

function JobInsight({ kind }) {
  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => { apiFetch("/jobs").then(setJobs).catch(() => {}); }, []);
  const run = async () => {
    if (!jobId) { toast.error("Pick a job first"); return; }
    setLoading(true); setData(null);
    try { setData(await apiFetch(`/ai/${kind}/${jobId}`)); } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };
  const isGap = kind === "skill-gap";
  return (
    <div className="space-y-6" data-testid={`ai-${kind}`}>
      <div className="flex flex-wrap items-center gap-3">
        <Select value={jobId} onValueChange={setJobId}>
          <SelectTrigger className="w-72" data-testid={`${kind}-job-select`}><SelectValue placeholder="Select a job to analyze" /></SelectTrigger>
          <SelectContent>{jobs.slice(0, 30).map(j => <SelectItem key={j.id} value={j.id}>{j.title} · {j.companyName}</SelectItem>)}</SelectContent>
        </Select>
        <Button onClick={run} disabled={loading || !jobId} data-testid={`run-${kind}`}><Sparkles className="w-4 h-4 mr-2" />{loading ? "Analyzing..." : "Analyze"}</Button>
      </div>
      {loading && <Skeleton className="h-48 rounded-xl" />}
      {data && isGap && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <ScoreCard label="Skill Match" value={data.matchPercent} />
          <div className="border border-border rounded-xl p-5">
            <div className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">Missing skills</div>
            <div className="flex flex-wrap gap-1.5 mt-3">{(data.missingSkills || []).map(s => <Badge key={s} variant="secondary" className="font-normal">{s}</Badge>)}</div>
          </div>
          <div className="border border-border rounded-xl p-5">
            <div className="text-xs tracking-[0.2em] uppercase font-semibold text-muted-foreground">Estimated learning</div>
            <div className="font-display text-3xl font-medium mt-2">{data.totalLearningHours ?? "—"}<span className="text-base text-muted-foreground"> hrs</span></div>
          </div>
          <div className="lg:col-span-2 border border-border rounded-xl p-6">
            <div className="font-display text-lg font-medium mb-3">Learning roadmap</div>
            <ol className="space-y-2">
              {(data.roadmap || []).map((r, i) => (
                <li key={i} className="text-sm flex gap-3 items-start"><span className="text-accent font-mono text-xs mt-1">{String(i+1).padStart(2,"0")}</span><div><div className="font-medium">{r.topic}</div><div className="text-xs text-muted-foreground">{r.step} · ~{r.estimatedHours}h</div></div></li>
              ))}
            </ol>
          </div>
          <div className="border border-border rounded-xl p-6">
            <div className="font-display text-lg font-medium mb-3">Recommended courses</div>
            <ul className="space-y-2">{(data.recommendedCourses || []).map((c, i) => <li key={i} className="text-sm"><div className="font-medium">{c.title}</div><div className="text-xs text-muted-foreground">{c.provider}</div></li>)}</ul>
          </div>
        </div>
      )}
      {data && !isGap && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <ScoreCard label="Selection prob." value={data.selectionProbability} />
            <ScoreCard label="Interview prob." value={data.interviewProbability} />
            <ScoreCard label="Hiring likelihood" value={data.hiringLikelihood} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[["Strengths", data.strengths, "text-success"], ["Weaknesses", data.weaknesses, "text-destructive"], ["Improvements", data.improvementSuggestions, "text-accent"]].map(([t, arr, c]) => (
              <div key={t} className="border border-border rounded-xl p-5">
                <div className={`text-xs tracking-[0.2em] uppercase font-semibold ${c}`}>{t}</div>
                <ul className="mt-3 space-y-1.5 text-sm">{(arr || []).map((x, i) => <li key={i}>• {x}</li>)}</ul>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Mentor() {
  const [messages, setMessages] = useState([{ role: "bot", text: "Hi! I'm Placera Coach. Ask me anything about your career — internships, skills to build, interview prep, anything." }]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async () => {
    if (!input.trim() || sending) return;
    const msg = input.trim();
    setInput(""); setSending(true);
    setMessages(m => [...m, { role: "user", text: msg }]);
    try {
      const { sessionId: sid, reply } = await apiFetch("/ai/mentor", { method: "POST", body: JSON.stringify({ message: msg, sessionId }) });
      setSessionId(sid);
      setMessages(m => [...m, { role: "bot", text: reply }]);
    } catch (e) { toast.error(e.message); } finally { setSending(false); }
  };

  return (
    <div className="border border-border rounded-xl flex flex-col h-[60vh]" data-testid="ai-mentor">
      <div className="px-5 py-4 border-b border-border flex items-center gap-2"><Bot className="w-4 h-4 text-accent" /><span className="font-medium">Placera Coach</span><Badge variant="secondary" className="ml-auto font-normal">Claude Sonnet 4.5</Badge></div>
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-foreground text-background" : "bg-secondary text-foreground"}`}>{m.text}</div>
          </div>
        ))}
        {sending && <div className="flex justify-start"><div className="bg-secondary rounded-2xl px-4 py-2.5"><span className="inline-flex gap-1"><span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-pulse" /><span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:150ms]" /><span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-pulse [animation-delay:300ms]" /></span></div></div>}
        <div ref={endRef} />
      </div>
      <div className="p-4 border-t border-border flex gap-2">
        <Input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Ask anything — e.g. 'Which 3 skills should I learn next?'" data-testid="mentor-input" />
        <Button onClick={send} disabled={sending || !input.trim()} data-testid="mentor-send"><Send className="w-4 h-4" /></Button>
      </div>
    </div>
  );
}

class ErrorBoundary extends (require("react")).Component {
  constructor(p){super(p);this.state={e:null}}
  static getDerivedStateFromError(e){return {e}}
  render(){return this.state.e?<div className="border border-destructive/30 bg-destructive/5 text-destructive rounded-xl p-6 text-sm">Something went wrong: {String(this.state.e?.message||this.state.e)}. <button className="underline ml-2" onClick={()=>this.setState({e:null})}>Try again</button></div>:this.props.children}
}

export default function AiInsights() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase font-semibold text-accent mb-3"><Sparkles className="w-3.5 h-3.5" /> AI-Powered</div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight font-medium">Your AI career toolkit</h1>
          <p className="text-muted-foreground mt-2">Four intelligent tools to accelerate your placement journey — powered by Claude Sonnet 4.5.</p>
        </div>
        <Tabs defaultValue="readiness">
          <TabsList className="grid grid-cols-2 md:grid-cols-5 mb-8">
            <TabsTrigger value="readiness" data-testid="tab-readiness"><Target className="w-3.5 h-3.5 mr-1.5" /> Readiness</TabsTrigger>
            <TabsTrigger value="skill-gap" data-testid="tab-skill-gap"><TrendingUp className="w-3.5 h-3.5 mr-1.5" /> Skill Gap</TabsTrigger>
            <TabsTrigger value="job-success" data-testid="tab-job-success"><Sparkles className="w-3.5 h-3.5 mr-1.5" /> Job Success</TabsTrigger>
            <TabsTrigger value="mentor" data-testid="tab-mentor"><MessageSquare className="w-3.5 h-3.5 mr-1.5" /> Coach</TabsTrigger>
            <TabsTrigger value="portfolio" data-testid="tab-portfolio"><Globe className="w-3.5 h-3.5 mr-1.5" /> Portfolio</TabsTrigger>
          </TabsList>
          <TabsContent value="readiness"><Readiness /></TabsContent>
          <TabsContent value="skill-gap"><JobInsight kind="skill-gap" /></TabsContent>
          <TabsContent value="job-success"><JobInsight kind="job-success" /></TabsContent>
          <TabsContent value="mentor"><ErrorBoundary><Mentor /></ErrorBoundary></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
