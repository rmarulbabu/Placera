import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/Navbar";
import JobCard from "@/components/JobCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { db, SKILL_OPTIONS } from "@/lib/mockData";
import { useAuth } from "@/lib/store";

const LOCATIONS = ["All", "Remote", "Bangalore, IN", "San Francisco, CA", "Berlin, DE", "Singapore", "Mumbai, IN", "London, UK", "New York, NY"];

export default function StudentDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("All");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [stipend, setStipend] = useState([0]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [sort, setSort] = useState("recent");
  const [filtersOpen, setFiltersOpen] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setJobs(db.getJobs().filter((j) => j.status === "approved"));
      setLoading(false);
    }, 400);
    return () => clearTimeout(t);
  }, []);

  const studentSkills = user ? (db.getStudentProfile(user.id)?.skills || []) : [];

  const filtered = useMemo(() => {
    let out = jobs.filter((j) => {
      if (query) {
        const q = query.toLowerCase();
        if (!j.title.toLowerCase().includes(q) && !j.companyName.toLowerCase().includes(q) && !j.skillsRequired.some((s) => s.toLowerCase().includes(q))) return false;
      }
      if (location !== "All" && j.location !== location && !(location === "Remote" && j.isRemote)) return false;
      if (remoteOnly && !j.isRemote) return false;
      if (stipend[0] > 0 && j.stipendMax < stipend[0]) return false;
      if (selectedSkills.length && !selectedSkills.every((s) => j.skillsRequired.includes(s))) return false;
      return true;
    });
    if (sort === "stipend") out = [...out].sort((a, b) => b.stipendMax - a.stipendMax);
    else if (sort === "match" && studentSkills.length) {
      out = [...out].sort((a, b) => {
        const am = a.skillsRequired.filter((s) => studentSkills.includes(s)).length;
        const bm = b.skillsRequired.filter((s) => studentSkills.includes(s)).length;
        return bm - am;
      });
    } else out = [...out].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return out;
  }, [jobs, query, location, remoteOnly, stipend, selectedSkills, sort, studentSkills]);

  const toggleSkill = (s) => setSelectedSkills((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  const clearFilters = () => { setQuery(""); setLocation("All"); setRemoteOnly(false); setStipend([0]); setSelectedSkills([]); };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl tracking-tight font-medium">Find your next opportunity</h1>
            <p className="text-muted-foreground mt-2">{filtered.length} {filtered.length === 1 ? "role" : "roles"} matching your search</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-44" data-testid="sort-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most recent</SelectItem>
                <SelectItem value="match">Best match</SelectItem>
                <SelectItem value="stipend">Highest stipend</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => setFiltersOpen((v) => !v)} className="lg:hidden" data-testid="toggle-filters">
              <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Filters */}
          {filtersOpen && (
            <aside className="lg:col-span-3 space-y-6" data-testid="filters-panel">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search roles, companies..." className="pl-9" data-testid="search-input" />
              </div>

              <div className="border border-border rounded-xl p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Filters</h3>
                  <button onClick={clearFilters} className="text-xs text-muted-foreground hover:text-foreground" data-testid="clear-filters">Clear all</button>
                </div>

                <div className="space-y-2">
                  <Label>Location</Label>
                  <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger data-testid="location-select"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {LOCATIONS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox id="remote" checked={remoteOnly} onCheckedChange={setRemoteOnly} data-testid="remote-only" />
                  <Label htmlFor="remote" className="font-normal cursor-pointer">Remote only</Label>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Min stipend</Label>
                    <span className="text-sm font-mono text-muted-foreground">₹{stipend[0]}k+</span>
                  </div>
                  <Slider value={stipend} onValueChange={setStipend} max={80} step={5} data-testid="stipend-slider" />
                </div>

                <div className="space-y-2">
                  <Label>Skills</Label>
                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
                    {SKILL_OPTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => toggleSkill(s)}
                        className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${selectedSkills.includes(s) ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/40"}`}
                        data-testid={`skill-${s}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          )}

          <main className={filtersOpen ? "lg:col-span-9" : "lg:col-span-12"}>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="border border-dashed border-border rounded-xl p-16 text-center">
                <div className="font-display text-xl">No roles match your filters</div>
                <p className="text-muted-foreground mt-2">Try clearing some filters or broadening your search.</p>
                <Button variant="outline" className="mt-6" onClick={clearFilters} data-testid="empty-clear">
                  <X className="w-4 h-4 mr-2" /> Clear filters
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((job) => <JobCard key={job.id} job={job} />)}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
