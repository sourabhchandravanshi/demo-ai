import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { 
  BarChart3, 
  Settings,
  MessageSquare,
  Save,
  Calendar,
  Zap,
  Cable
} from "@/components/icons";

export default async function IntegrationsSettingsPage() {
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
          <Link href="/settings/agent" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-gray-800/50 hover:text-white transition-colors">
            <MessageSquare className="w-5 h-5" />
            Agent Config
          </Link>
          <Link href="/settings/integrations" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-500/10 text-indigo-400 font-medium">
            <Settings className="w-5 h-5" />
            Integrations
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <main className="md:ml-64 p-8 pt-24 md:pt-8 max-w-4xl mx-auto">
        <header className="mb-10 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold">Integrations</h1>
            <p className="text-gray-400 mt-2">Connect demo exp to your existing systems safely via webhooks.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors">
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </header>

        <div className="space-y-8">
          
          {/* CRMs via Zapier */}
          <div className="p-6 md:p-8 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <h2 className="text-xl font-bold mb-2 flex items-center"><Cable className="w-5 h-5 mr-3 text-orange-400" /> Webhook (HubSpot, Salesforce)</h2>
            <p className="text-gray-400 text-sm mb-6">At the end of every demo, the agent will POST the lead data, score, and transcript payload to this webhook.</p>
            
            <div className="flex gap-4 items-center">
               <input 
                  type="text" 
                  defaultValue="https://hooks.zapier.com/hooks/catch/26832635/uxvg2qr/" 
                  className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500 font-mono" 
                  placeholder="https://hooks.zapier.com/..." 
               />
               <button className="px-4 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 font-medium text-sm transition-colors border border-gray-700">Test</button>
            </div>
            <p className="text-xs text-gray-500 mt-3 ml-2">Use Zapier or Make to route this payload into HubSpot.</p>
          </div>

          {/* Calendly */}
          <div className="p-6 md:p-8 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <h2 className="text-xl font-bold mb-2 flex items-center"><Calendar className="w-5 h-5 mr-3 text-blue-400" /> Calendly Link</h2>
            <p className="text-gray-400 text-sm mb-6">When a lead scores highly (80+), the AI will directly display this booking link inside the conversational modal.</p>
            
             <div className="flex gap-4 items-center">
               <input 
                  type="text" 
                  defaultValue="https://calendly.com/acmecorp" 
                  className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 font-mono" 
                  placeholder="https://calendly.com/" 
               />
            </div>
          </div>

          {/* Slack Alerts */}
          <div className="p-6 md:p-8 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <h2 className="text-xl font-bold mb-2 flex items-center"><Zap className="w-5 h-5 mr-3 text-cyan-400" /> Slack Alerts</h2>
            <p className="text-gray-400 text-sm mb-6">Enter a Slack Incoming Webhook to get instantly notified about high-value prospects.</p>
            
             <div className="flex gap-4 items-center">
               <input 
                  type="text" 
                  className="flex-1 bg-[#030712] border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cyan-500 font-mono text-gray-200" 
                  placeholder="https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX" 
               />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
