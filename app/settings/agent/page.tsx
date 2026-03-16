import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { 
  BarChart3, 
  Settings,
  MessageSquare,
  Bot,
  Save,
  BookOpen,
  ListChecks,
  ImageIcon
} from "@/components/icons";

export default async function AgentSettingsPage() {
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
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-gray-800/50 hover:text-white transition-colors">
            <BarChart3 className="w-5 h-5" />
            Overview
          </Link>
          <Link href="/settings/agent" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-500/10 text-indigo-400 font-medium">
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
      <main className="md:ml-64 p-8 pt-24 md:pt-8 max-w-4xl mx-auto">
        <header className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold">Agent Configuration</h1>
            <p className="text-gray-400 mt-2">Customize how your AI sales agent behaves and what it knows.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors">
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </header>

        <div className="space-y-8">
          
          {/* Card 1: System Prompt */}
          <div className="p-6 md:p-8 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <h2 className="text-xl font-bold mb-2 flex items-center"><Bot className="w-5 h-5 mr-3 text-indigo-400" /> System Prompt & Persona</h2>
            <p className="text-gray-400 text-sm mb-6">Define the core personality, tone of voice, and master instructions for the demo agent.</p>
            
            <div className="space-y-4">
              <textarea 
                className="w-full h-48 bg-[#030712] border border-gray-800 rounded-xl p-4 text-gray-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono leading-relaxed resize-none"
                defaultValue={"You are Daniel, an AI sales agent for demo exp. Your goal is to run a 5-minute interactive product demo. Be enthusiastic, concise, and professional. Ask discovery questions before jumping into features."}
              />
            </div>
          </div>

          {/* Card 2: Knowledge Base */}
          <div className="p-6 md:p-8 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <h2 className="text-xl font-bold mb-2 flex items-center"><BookOpen className="w-5 h-5 mr-3 text-cyan-400" /> Knowledge Base</h2>
            <p className="text-gray-400 text-sm mb-6">Paste your product documentation, FAQs, and pricing data here. The agent will pull from this to answer technical questions.</p>
            
            <div className="space-y-4">
               <textarea 
                className="w-full h-32 bg-[#030712] border border-gray-800 rounded-xl p-4 text-gray-200 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
                placeholder="Paste your product knowledge, pricing info, and FAQs here..."
              />
            </div>
          </div>

          {/* Card 3: Qualification Framework */}
          <div className="p-6 md:p-8 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <h2 className="text-xl font-bold mb-2 flex items-center"><ListChecks className="w-5 h-5 mr-3 text-emerald-400" /> Qualification Questions</h2>
            <p className="text-gray-400 text-sm mb-6">What must the agent discover before booking a call? (BANT criteria)</p>
            
            <div className="space-y-4">
               <div className="flex gap-3 items-start">
                 <div className="bg-gray-800 text-gray-400 px-3 py-1.5 rounded-lg text-sm font-mono mt-1">1</div>
                 <input type="text" defaultValue="What is your current size, and what tools are you using today?" className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
               </div>
               <div className="flex gap-3 items-start">
                 <div className="bg-gray-800 text-gray-400 px-3 py-1.5 rounded-lg text-sm font-mono mt-1">2</div>
                 <input type="text" defaultValue="What is the main challenge you are trying to solve?" className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
               </div>
               <div className="flex gap-3 items-start">
                 <div className="bg-gray-800 text-gray-400 px-3 py-1.5 rounded-lg text-sm font-mono mt-1">3</div>
                 <input type="text" defaultValue="Are you the primary decision maker on this purchase?" className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
               </div>
               <button className="text-sm text-emerald-400 font-medium hover:text-emerald-300 ml-12 mt-2 transition-colors">+ Add Question</button>
            </div>
          </div>

          {/* Card 4: Avatar Style */}
          <div className="p-6 md:p-8 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <h2 className="text-xl font-bold mb-2 flex items-center"><ImageIcon className="w-5 h-5 mr-3 text-pink-400" /> Video Avatar</h2>
            <p className="text-gray-400 text-sm mb-6">Select the visual appearance of your AI agent (via Tavus replica ID).</p>
            
            <div className="flex gap-4">
               <input type="text" defaultValue="rf4e9d9790f0" className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-pink-500 font-mono" placeholder="Tavus Replica ID" />
            </div>
            <p className="text-xs text-gray-500 mt-3 ml-2">You can find your Replica ID in the Tavus Developer Portal.</p>
          </div>

        </div>
      </main>
    </div>
  );
}
