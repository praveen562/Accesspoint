
import {
  LayoutDashboard,
  ScanSearch,
  ShieldAlert,
  Bot,
  FileBarChart,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  Globe,
  CheckCircle2,
  Activity,
  ChevronDown,
  Zap,
  X,
  ExternalLink,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import { useState } from "react";

// -------------------- TYPES --------------------

type Violation = {
  id: string;
  impact: string;
  description: string;
  help: string;
  help_url: string;
  affected_nodes: {
    selector: string[];
    html: string;
    failure_summary: string;
  }[];
};

type ScanResult = {
  scan_id: string;
  status: string;
  website: string;
  total_violations: number;
  passed_checks: number;
  incomplete_checks: number;
  violations: Violation[];
};

// -------------------- STATIC DATA --------------------

const scanData = [
  { day: "Mon", scans: 0 },
  { day: "Tue", scans: 0 },
  { day: "Wed", scans: 0 },
  { day: "Thu", scans: 0 },
  { day: "Fri", scans: 0 },
  { day: "Sat", scans: 0 },
  { day: "Sun", scans: 0 },
];

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Website Scanner", icon: ScanSearch },
  { name: "Violations", icon: ShieldAlert },
  { name: "AI Repair Assistant", icon: Bot },
  { name: "Reports", icon: FileBarChart },
];

// -------------------- MAIN APP --------------------

function App() {
  const [showScanInput, setShowScanInput] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState("");

  const [scanResults, setScanResults] = useState<ScanResult | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState("");

  // -------------------- NEW SCAN --------------------

  function openNewScan() {
    setShowScanInput(true);
    setWebsiteUrl("");
    setScanResults(null);
    setScanError("");
  }

  // -------------------- START SCAN --------------------

  async function handleNewScan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!websiteUrl.trim()) {
      setScanError("Please enter a website URL.");
      return;
    }

    let normalizedUrl = websiteUrl.trim();

    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      setScanError("Please enter a valid website URL.");
      return;
    }

    setScanning(true);
    setScanError("");
    setScanResults(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/scans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: normalizedUrl,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(
          errorData?.detail
            ? typeof errorData.detail === "string"
              ? errorData.detail
              : JSON.stringify(errorData.detail)
            : `Scan failed with status ${response.status}`
        );
      }

      const data: ScanResult = await response.json();

      setScanResults(data);
    } catch (error) {
      setScanError(
        error instanceof Error
          ? error.message
          : "Something went wrong while scanning."
      );
    } finally {
      setScanning(false);
    }
  }

  // -------------------- UI --------------------

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex">

      {/* SIDEBAR */}

      <aside className="w-64 border-r border-white/[0.07] bg-[#0d0d10] flex flex-col shrink-0">

        <div className="h-20 px-6 flex items-center gap-3 border-b border-white/[0.07]">

          <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center">
            <Zap size={21} className="text-white" />
          </div>

          <div>
            <h1 className="font-bold text-lg tracking-tight">
              AccessPilot
            </h1>

            <p className="text-[10px] text-zinc-500 tracking-[2px] uppercase">
              Accessibility Intelligence
            </p>
          </div>

        </div>

        <div className="px-4 pt-7">

          <p className="text-[10px] font-semibold tracking-[2px] text-zinc-600 px-3 mb-3">
            WORKSPACE
          </p>

          <nav className="space-y-1">

            {navigation.map((item, index) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
                    index === 0
                      ? "bg-violet-500/10 text-violet-300 border border-violet-500/20"
                      : "text-zinc-500 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon size={18} />
                  {item.name}
                </button>
              );
            })}

          </nav>

        </div>

        <div className="mt-auto p-4">

          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">

            <div className="flex items-center gap-2 mb-2">
              <Activity size={15} className="text-emerald-400" />
              <span className="text-xs font-medium">System status</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />

              <span className="text-xs text-zinc-500">
                Backend connection required
              </span>
            </div>

          </div>

          <button className="flex items-center gap-3 px-3 py-4 text-sm text-zinc-500 hover:text-white">
            <Settings size={18} />
            Settings
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="flex-1 min-w-0">

        {/* TOP NAVIGATION */}

        <header className="h-20 border-b border-white/[0.07] flex items-center justify-between px-8">

          <div>
            <p className="text-xs text-zinc-500">
              Workspace / Overview
            </p>

            <h2 className="font-semibold text-lg mt-1">
              Dashboard
            </h2>
          </div>

          <div className="flex items-center gap-5">

            <div className="hidden md:flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-zinc-500">
              <Search size={15} />
              <span className="text-xs">Search anything...</span>

              <span className="text-[10px] border border-white/10 rounded px-1">
                Ctrl K
              </span>
            </div>

            <button className="relative text-zinc-400 hover:text-white">
              <Bell size={19} />

              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-violet-500" />
            </button>

            <div className="flex items-center gap-2 border-l border-white/10 pl-5">

              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-700 flex items-center justify-center font-semibold text-sm">
                AP
              </div>

              <ChevronDown size={15} className="text-zinc-500" />

            </div>

          </div>

        </header>

        <div className="p-8 max-w-[1500px] mx-auto">

          {/* WELCOME SECTION */}

          <section className="flex flex-wrap items-center justify-between gap-4 mb-8">

            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Welcome back 👋
              </h1>

              <p className="text-sm text-zinc-500 mt-2">
                Monitor, analyze and improve website accessibility.
              </p>
            </div>

            <button
              onClick={openNewScan}
              disabled={scanning}
              className="flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-4 py-2.5 text-sm font-medium transition shadow-lg shadow-violet-900/20"
            >
              <Plus size={17} />
              New scan
            </button>

          </section>

          {/* NEW SCAN INPUT */}

          {showScanInput && (

            <section className="mb-8 rounded-xl border border-violet-500/30 bg-[#111114] p-6">

              <div className="flex items-start justify-between gap-4 mb-5">

                <div>
                  <div className="flex items-center gap-2">
                    <ScanSearch size={19} className="text-violet-400" />

                    <h3 className="font-semibold">
                      Start a new accessibility scan
                    </h3>
                  </div>

                  <p className="text-xs text-zinc-500 mt-2">
                    Enter a website URL to inspect its accessibility.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setShowScanInput(false);
                    setScanResults(null);
                    setScanError("");
                    setWebsiteUrl("");
                  }}
                  disabled={scanning}
                  className="text-zinc-500 hover:text-white"
                  aria-label="Close scan form"
                >
                  <X size={18} />
                </button>

              </div>

              <form onSubmit={handleNewScan}>

                <label
                  htmlFor="websiteUrl"
                  className="block text-xs font-medium text-zinc-400 mb-2"
                >
                  Website URL
                </label>

                <div className="flex flex-col sm:flex-row gap-3">

                  <div className="flex-1 relative">

                    <Globe
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                    />

                    <input
                      id="websiteUrl"
                      type="text"
                      value={websiteUrl}
                      onChange={(event) => setWebsiteUrl(event.target.value)}
                      placeholder="https://example.com"
                      disabled={scanning}
                      className="w-full bg-[#09090b] border border-white/10 rounded-lg pl-11 pr-4 py-3 text-sm text-white outline-none focus:border-violet-500 transition placeholder:text-zinc-600 disabled:opacity-50"
                    />

                  </div>

                  <button
                    type="submit"
                    disabled={scanning || !websiteUrl.trim()}
                    className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg px-6 py-3 text-sm font-medium transition"
                  >
                    {scanning ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Scanning...
                      </>
                    ) : (
                      <>
                        <ScanSearch size={17} />
                        Start scan
                      </>
                    )}
                  </button>

                </div>

                <p className="text-[11px] text-zinc-600 mt-3">
                  Example: https://example.com
                </p>

              </form>

              {/* SCANNING STATUS */}

              {scanning && (

                <div className="mt-6 rounded-lg border border-violet-500/20 bg-violet-500/10 p-4">

                  <div className="flex items-center gap-3">

                    <div className="w-5 h-5 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />

                    <div>
                      <p className="text-sm font-medium text-violet-300">
                        Accessibility scan in progress
                      </p>

                      <p className="text-xs text-zinc-400 mt-1">
                        Playwright and axe-core are inspecting the website.
                      </p>
                    </div>

                  </div>

                </div>

              )}

              {/* SCAN ERROR */}

              {scanError && (

                <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4">

                  <div className="flex items-center gap-2 text-red-400">
                    <ShieldAlert size={17} />

                    <h3 className="font-semibold text-sm">
                      Scan failed
                    </h3>
                  </div>

                  <p className="text-sm text-red-300 mt-2 break-words">
                    {scanError}
                  </p>

                </div>

              )}

              {/* SCAN RESULTS */}

              {scanResults && (

                <section className="mt-7 border-t border-white/[0.07] pt-6">

                  <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                    <div>
                      <h3 className="font-semibold text-lg">
                        Scan results
                      </h3>

                      <p className="text-xs text-zinc-500 mt-1 break-all">
                        {scanResults.website}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg">
                      <CheckCircle2 size={14} />
                      {scanResults.status}
                    </span>

                  </div>

                  <p className="text-[11px] text-zinc-600 mb-5 break-all">
                    Scan ID: {scanResults.scan_id}
                  </p>

                  {/* RESULT STATISTICS */}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">

                    <div className="rounded-lg bg-red-500/[0.06] border border-red-500/20 p-5">
                      <p className="text-2xl font-bold text-red-400">
                        {scanResults.total_violations}
                      </p>

                      <p className="text-xs text-zinc-500 mt-1">
                        Total violations
                      </p>
                    </div>

                    <div className="rounded-lg bg-emerald-500/[0.06] border border-emerald-500/20 p-5">
                      <p className="text-2xl font-bold text-emerald-400">
                        {scanResults.passed_checks}
                      </p>

                      <p className="text-xs text-zinc-500 mt-1">
                        Passed checks
                      </p>
                    </div>

                    <div className="rounded-lg bg-amber-500/[0.06] border border-amber-500/20 p-5">
                      <p className="text-2xl font-bold text-amber-400">
                        {scanResults.incomplete_checks}
                      </p>

                      <p className="text-xs text-zinc-500 mt-1">
                        Incomplete checks
                      </p>
                    </div>

                  </div>

                  {/* VIOLATIONS */}

                  <div>

                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-semibold">
                        Detected accessibility violations
                      </h4>

                      <span className="text-xs text-zinc-500">
                        {scanResults.violations.length} rules
                      </span>
                    </div>

                    {scanResults.violations.length === 0 ? (

                      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/[0.05] p-6 text-center">

                        <CheckCircle2
                          size={30}
                          className="text-emerald-400 mx-auto mb-3"
                        />

                        <p className="text-sm font-medium text-emerald-300">
                          No violations detected
                        </p>

                        <p className="text-xs text-zinc-500 mt-2">
                          Axe-core did not identify any violations in this scan.
                        </p>

                      </div>

                    ) : (

                      <div className="space-y-3">

                        {scanResults.violations.map((violation, index) => (

                          <details
                            key={`${violation.id}-${index}`}
                            className="group rounded-lg border border-white/[0.07] bg-white/[0.015] open:bg-white/[0.03]"
                          >

                            <summary className="cursor-pointer list-none p-4">

                              <div className="flex flex-wrap justify-between items-center gap-3">

                                <div className="flex items-center gap-3">

                                  <ShieldAlert
                                    size={17}
                                    className="text-red-400 shrink-0"
                                  />

                                  <div>
                                    <h5 className="text-sm font-medium">
                                      {violation.id}
                                    </h5>

                                    <p className="text-xs text-zinc-500 mt-1">
                                      {violation.affected_nodes.length} affected elements
                                    </p>
                                  </div>

                                </div>

                                <div className="flex items-center gap-3">

                                  <span
                                    className={`text-[10px] uppercase font-semibold px-2 py-1 rounded ${
                                      violation.impact === "critical"
                                        ? "bg-red-500/10 text-red-400"
                                        : violation.impact === "serious"
                                        ? "bg-orange-500/10 text-orange-400"
                                        : "bg-amber-500/10 text-amber-400"
                                    }`}
                                  >
                                    {violation.impact || "Unknown"}
                                  </span>

                                  <ChevronDown
                                    size={15}
                                    className="text-zinc-500 transition-transform group-open:rotate-180"
                                  />

                                </div>

                              </div>

                            </summary>

                            <div className="px-4 pb-4 border-t border-white/[0.05]">

                              <p className="text-sm text-zinc-400 mt-3">
                                {violation.description}
                              </p>

                              <p className="text-xs text-zinc-500 mt-2">
                                {violation.help}
                              </p>

                              <div className="mt-4 space-y-3">

                                {violation.affected_nodes.map((node, nodeIndex) => (

                                  <div
                                    key={`${violation.id}-${nodeIndex}`}
                                    className="rounded-lg bg-black/30 p-3"
                                  >

                                    <p className="text-xs text-violet-300 mb-2 break-all">
                                      Selector: {node.selector.join(", ")}
                                    </p>

                                    <pre className="text-xs text-zinc-400 whitespace-pre-wrap break-all overflow-x-auto">
                                      {node.html}
                                    </pre>

                                    <p className="text-xs text-zinc-500 mt-3 whitespace-pre-wrap">
                                      {node.failure_summary}
                                    </p>

                                  </div>

                                ))}

                              </div>

                              {violation.help_url && (

                                <a
                                  href={violation.help_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 mt-4"
                                >
                                  View accessibility guidance
                                  <ExternalLink size={13} />
                                </a>

                              )}

                            </div>

                          </details>

                        ))}

                      </div>

                    )}

                  </div>

                </section>

              )}

            </section>

          )}

          {/* DASHBOARD STATISTICS */}

          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">

            <StatCard
              title="Total scans"
              value="—"
              change="No data yet"
              icon={<ScanSearch size={19} />}
              color="violet"
            />

            <StatCard
              title="Accessibility score"
              value="—"
              change="Awaiting scans"
              icon={<CheckCircle2 size={19} />}
              color="emerald"
            />

            <StatCard
              title="Total violations"
              value="—"
              change="Awaiting scans"
              icon={<ShieldAlert size={19} />}
              color="orange"
            />

            <StatCard
              title="AI fixes suggested"
              value="—"
              change="Not available yet"
              icon={<Bot size={19} />}
              color="blue"
            />

          </section>

          {/* ANALYTICS */}

          <section className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-7">

            <div className="xl:col-span-2 rounded-xl border border-white/[0.07] bg-[#111114] p-6">

              <div className="flex justify-between items-center mb-7">

                <div>
                  <h3 className="font-semibold">Scan activity</h3>

                  <p className="text-xs text-zinc-500 mt-1">
                    Weekly website scan activity
                  </p>
                </div>

                <span className="text-xs text-zinc-500 border border-white/10 rounded-lg px-3 py-2">
                  Last 7 days
                  <ChevronDown size={13} className="inline ml-1" />
                </span>

              </div>

              <div className="h-64 w-full">

                <ResponsiveContainer width="100%" height="100%">

                  <BarChart data={scanData}>

                    <CartesianGrid
                      stroke="#27272a"
                      vertical={false}
                      strokeDasharray="4 4"
                    />

                    <XAxis
                      dataKey="day"
                      stroke="#71717a"
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "#18181b",
                        border: "1px solid #3f3f46",
                        borderRadius: "8px",
                        color: "#fff",
                      }}
                    />

                    <Bar
                      dataKey="scans"
                      fill="#8b5cf6"
                      radius={[5, 5, 0, 0]}
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>

              <p className="text-xs text-zinc-600 text-center mt-2">
                Activity data will appear when scan history is implemented.
              </p>

            </div>

            {/* ACCESSIBILITY OVERVIEW */}

            <div className="rounded-xl border border-white/[0.07] bg-[#111114] p-6">

              <h3 className="font-semibold">
                Accessibility overview
              </h3>

              <p className="text-xs text-zinc-500 mt-1">
                Overall workspace performance
              </p>

              <div className="flex flex-col items-center py-8">

                <div className="w-36 h-36 rounded-full border-[10px] border-violet-500/20 flex items-center justify-center">

                  <div className="text-center">
                    <p className="text-3xl font-bold">—</p>

                    <p className="text-[10px] text-zinc-500">
                      NO DATA
                    </p>
                  </div>

                </div>

                <p className="text-sm text-zinc-500 mt-5">
                  Complete your first scan
                </p>

              </div>

              <div className="border-t border-white/[0.07] pt-4 flex justify-between">
                <span className="text-xs text-zinc-500">
                  Websites monitored
                </span>

                <span className="text-sm font-semibold">0</span>
              </div>

            </div>

          </section>

          {/* EMPTY RECENT SCANS */}

          <section className="rounded-xl border border-white/[0.07] bg-[#111114] overflow-hidden">

            <div className="p-6">

              <div className="flex items-center justify-between">

                <div>
                  <h3 className="font-semibold">Recent scans</h3>

                  <p className="text-xs text-zinc-500 mt-1">
                    Your latest accessibility audit activity
                  </p>
                </div>

                <ScanSearch size={19} className="text-zinc-500" />

              </div>

              <div className="py-12 text-center">

                <Globe
                  size={30}
                  className="text-zinc-600 mx-auto mb-3"
                />

                <p className="text-sm font-medium text-zinc-400">
                  No scans yet
                </p>

                <p className="text-xs text-zinc-600 mt-2">
                  Start your first website accessibility scan to see it here.
                </p>

                <button
                  onClick={openNewScan}
                  className="mt-5 inline-flex items-center gap-2 text-xs text-violet-400 hover:text-violet-300"
                >
                  <Plus size={14} />
                  Start your first scan
                </button>

              </div>

            </div>

          </section>

          {/* FOOTER */}

          <footer className="py-7 text-center text-xs text-zinc-600">
            AccessPilot · AI-powered Accessibility Intelligence
          </footer>

        </div>

      </main>

    </div>
  );
}

// -------------------- STAT CARD --------------------

function StatCard({
  title,
  value,
  change,
  icon,
  color,
}: {
  title: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  color: string;
}) {

  const colors: Record<string, string> = {
    violet: "bg-violet-500/10 text-violet-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    orange: "bg-orange-500/10 text-orange-400",
    blue: "bg-blue-500/10 text-blue-400",
  };

  return (

    <div className="rounded-xl border border-white/[0.07] bg-[#111114] p-5 hover:border-white/15 transition">

      <div className="flex justify-between items-center">

        <p className="text-xs text-zinc-500">
          {title}
        </p>

        <div className={`p-2 rounded-lg ${colors[color]}`}>
          {icon}
        </div>

      </div>

      <div className="flex items-end justify-between mt-5">

        <h3 className="text-2xl font-semibold tracking-tight">
          {value}
        </h3>

        <span className="text-[11px] text-zinc-500 mb-1">
          {change}
        </span>

      </div>

      <p className="text-[10px] text-zinc-600 mt-2">
        Workspace statistics
      </p>

    </div>

  );
}

export default App;
