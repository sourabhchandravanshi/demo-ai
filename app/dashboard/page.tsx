import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { 
  Users, 
  Target, 
  BarChart3, 
  ArrowUpRight, 
  MessageSquare,
  Settings
} from "@/components/icons";

// Mock data (matches our Supabase schema)
const MOCK_STATS = {
  totalDemos: 142,
  avgScore: 78,
  conversionRate: 24.5
};

const MOCK_SESSIONS = [
  { id: "sess-1", prospect_name: "Sarah Jenkins", company: "Acme Corp", score: 92, intent: "high", created_at: "2026-03-16T10:00:00Z" },
  { id: "sess-2", prospect_name: "Michael Chen", company: "TechFlow", score: 65, intent: "medium", created_at: "2026-03-15T14:30:00Z" },
  { id: "sess-3", prospect_name: "Emma Watson", company: "Global Industries", score: 45, intent: "low", created_at: "2026-03-15T09:15:00Z" },
  { id: "sess-4", prospect_name: "David Kim", company: "StartupX", score: 88, intent: "high", created_at: "2026-03-14T16:45:00Z" },
];

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  return (
    <div className="min-h-screen bg-[#030712] text-white">
      {/* Sidebar / Nav */}
      <div className="fixed top-0 left-0 h-full w-64 border-r border-gray-800 bg-[#0a0f1c] p-6 hidden md:block z-40">
        <div className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400 mb-10">
          demo exp
        </div>
        <nav className="space-y-2">
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-500/10 text-indigo-400 font-medium">
            <BarChart3 className="w-5 h-5" />
            Overview
          </Link>
          <Link href="/settings/agent" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-gray-800/50 hover:text-white transition-colors">
            <MessageSquare className="w-5 h-5" />
            Agent Config
          </Link>
          <Link href="/settings/integrations" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-gray-800/50 hover:text-white transition-colors">
            <Settings className="w-5 h-5" />
            Integrations
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <main className="md:ml-64 p-8 pt-24 md:pt-8 max-w-7xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-400 mt-2">Welcome back. Here's how your AI demo agent is performing.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Stat 1 */}
          <div className="p-6 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-medium">Total Demos</h3>
              <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400"><Users className="w-5 h-5" /></div>
            </div>
            <div className="flex items-end justify-between">
              <div className="text-4xl font-bold">{MOCK_STATS.totalDemos}</div>
              <div className="flex items-center text-emerald-400 text-sm font-medium">
                <ArrowUpRight className="w-4 h-4 mr-1" /> +12%
              </div>
            </div>
          </div>
          {/* Stat 2 */}
          <div className="p-6 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-medium">Avg Lead Score</h3>
              <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400"><Target className="w-5 h-5" /></div>
            </div>
            <div className="flex items-end justify-between">
              <div className="text-4xl font-bold">{MOCK_STATS.avgScore} <span className="text-xl text-gray-500 font-normal">/ 100</span></div>
              <div className="flex items-center text-emerald-400 text-sm font-medium">
                <ArrowUpRight className="w-4 h-4 mr-1" /> +3%
              </div>
            </div>
          </div>
          {/* Stat 3 */}
          <div className="p-6 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 font-medium">Meeting Conversion</h3>
              <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400"><BarChart3 className="w-5 h-5" /></div>
            </div>
            <div className="flex items-end justify-between">
              <div className="text-4xl font-bold">{MOCK_STATS.conversionRate}%</div>
              <div className="flex items-center text-red-400 text-sm font-medium">
                <ArrowUpRight className="w-4 h-4 mr-1 transform rotate-90" /> -1%
              </div>
            </div>
          </div>
        </div>

        {/* Recent Sessions Table */}
        <div className="rounded-2xl border border-gray-800 bg-[#0a0f1c] overflow-hidden">
          <div className="p-6 border-b border-gray-800 flex justify-between items-center">
            <h2 className="text-xl font-bold">Recent Demo Sessions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#030712]/50 text-gray-400 text-sm border-b border-gray-800">
                <tr>
                  <th className="px-6 py-4 font-medium">Prospect</th>
                  <th className="px-6 py-4 font-medium">Company</th>
                  <th className="px-6 py-4 font-medium">Score</th>
                  <th className="px-6 py-4 font-medium">Intent</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {MOCK_SESSIONS.map((session) => (
                  <tr key={session.id} className="hover:bg-gray-800/20 transition-colors group">
                    <td className="px-6 py-4 font-medium">{session.prospect_name}</td>
                    <td className="px-6 py-4 text-gray-400">{session.company}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-gray-800 rounded-full h-2 max-w-[60px]">
                          <div 
                            className={`h-2 rounded-full ${session.score >= 80 ? 'bg-emerald-500' : session.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${session.score}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold">{session.score}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold
                        ${session.intent === 'high' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                          session.intent === 'medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 
                          'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                        {session.intent.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm">
                      {new Date(session.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        href={`/sessions/${session.id}`}
                        className="text-indigo-400 hover:text-indigo-300 font-medium text-sm transition-colors"
                      >
                        View Details →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
