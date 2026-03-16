import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft,
  Calendar,
  Clock,
  Building,
  Mail,
  Target,
  BarChart3,
  Bot,
  User
} from "@/components/icons";

// Mock Data
const MOCK_SESSION = {
  id: "sess-1",
  prospect_name: "Sarah Jenkins",
  prospect_email: "sarah@acmecorp.com",
  company: "Acme Corp",
  score: 92,
  intent: "high",
  next_step: "book_call",
  duration_seconds: 452,
  created_at: "2026-03-16T10:00:00Z",
};

const MOCK_TRANSCRIPT = [
  { id: 1, role: "system", content: "Joined meeting room", timestamp: "10:00:02" },
  { id: 2, role: "replica", content: "Hey there! I'm Daniel with demo exp. Thanks for checking us out today. What brings you by?", timestamp: "10:00:05" },
  { id: 3, role: "user", content: "Hi Daniel. We're a growing SaaS company and our sales team is overwhelmed with demo requests. We're looking for a way to automate the top-of-funnel.", timestamp: "10:00:20" },
  { id: 4, role: "replica", content: "I hear that a lot! That's exactly where demo exp comes in. We use conversational AI to pre-qualify leads and give them a 24/7 interactive demo. How big is your sales team right now?", timestamp: "10:00:35" },
  { id: 5, role: "user", content: "Right now it's just two AEs and they're booked solid for 3 weeks out. It's killing our momentum.", timestamp: "10:00:48" },
  { id: 6, role: "replica", content: "Waiting 3 weeks for a demo definitely hurts conversion. With demo exp, prospects just click 'View Demo' on your site and immediately drop into a conversation with me, or any avatar you create. I can qualify them based on your exact criteria, and if they're a fit, I'll drop your AEs' Calendly link right in the chat.", timestamp: "10:01:10" },
  { id: 7, role: "user", content: "That looks pretty cool. What kind of integration do you have with HubSpot?", timestamp: "10:01:25" },
  { id: 8, role: "replica", content: "We push everything straight to HubSpot. You get the lead's contact info, their qualification score, and the full transcript of my conversation with them attached to their contact record.", timestamp: "10:01:40" },
  { id: 9, role: "user", content: "Okay, we have the budget for this right now if we can get it implemented by end of quarter.", timestamp: "10:01:55" },
  { id: 10, role: "replica", content: "Awesome. Implementation usually takes less than an hour. Let's get you on a technical deep-dive with one of our engineers to make sure it's a perfect fit. I'm going to put a Calendly link on the screen for you now.", timestamp: "10:02:15" },
];

export default async function SessionDetailPage({ params }: { params: { id: string } }) {
  const { userId } = await auth();
  if (!userId) redirect("/");

  // Note: in a real app, use `params.id` to fetch the session & transcripts from Supabase.
  
  const m = Math.floor(MOCK_SESSION.duration_seconds / 60);
  const s = MOCK_SESSION.duration_seconds % 60;
  const durationStr = `${m}m ${s}s`;

  return (
    <div className="min-h-screen bg-[#030712] text-white p-6 md:p-8 pt-24 md:pt-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Link href="/dashboard" className="inline-flex items-center text-gray-400 hover:text-white transition-colors text-sm mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              {MOCK_SESSION.company} Demo
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                score {MOCK_SESSION.score}/100
              </span>
            </h1>
            <p className="text-gray-400 mt-2 flex items-center gap-4">
              <span className="flex items-center"><Calendar className="w-4 h-4 mr-1.5" /> {new Date(MOCK_SESSION.created_at).toLocaleDateString()}</span>
              <span className="flex items-center"><Clock className="w-4 h-4 mr-1.5" /> {durationStr}</span>
            </p>
          </div>
          <div className="flex gap-3">
             <button className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm font-medium transition-colors border border-gray-700">
               Share Recording
             </button>
             <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-medium transition-colors">
               Sync to CRM
             </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Details & Score */}
        <div className="space-y-6">
          {/* Prospect Card */}
          <div className="p-6 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <h2 className="text-lg font-bold mb-4 flex items-center"><User className="w-5 h-5 mr-2 text-indigo-400" /> Prospect Details</h2>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-400 mb-1">Name</div>
                <div className="font-medium text-white">{MOCK_SESSION.prospect_name}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400 mb-1 flex items-center"><Mail className="w-3.5 h-3.5 mr-1" /> Email</div>
                <div className="font-medium text-white">{MOCK_SESSION.prospect_email}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400 mb-1 flex items-center"><Building className="w-3.5 h-3.5 mr-1" /> Company</div>
                <div className="font-medium text-white">{MOCK_SESSION.company}</div>
              </div>
            </div>
          </div>

          {/* AI Qualification Card */}
          <div className="p-6 rounded-2xl border border-gray-800 bg-[#0a0f1c]">
            <h2 className="text-lg font-bold mb-4 flex items-center"><Target className="w-5 h-5 mr-2 text-emerald-400" /> Qualification</h2>
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Buying Intent</span>
                  <span className="font-bold text-emerald-400 capitalize">{MOCK_SESSION.intent}</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div className="bg-emerald-500 h-2 rounded-full w-[90%]"></div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-800">
                <div className="text-sm text-gray-400 mb-2">AI Summary</div>
                <p className="text-sm text-gray-300 leading-relaxed">
                  Prospect is a SaaS founder experiencing a bottleneck in top-of-funnel sales. Confirmed budget available and urgent timeline (end of quarter). Proceeding to technical deep dive.
                </p>
              </div>

              <div className="pt-4 border-t border-gray-800">
                <div className="text-sm text-gray-400 mb-2">Outcome</div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md text-sm font-semibold">
                    Calendly Meeting Booked
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Transcript Viewer */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-gray-800 bg-[#0a0f1c] flex flex-col h-[700px]">
            <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-[#0a0f1c] rounded-t-2xl z-10">
              <h2 className="text-lg font-bold flex items-center"><Bot className="w-5 h-5 mr-2 text-indigo-400" /> Conversation Transcript</h2>
              <span className="text-sm text-gray-400">{MOCK_TRANSCRIPT.length} Messages</span>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {MOCK_TRANSCRIPT.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  
                  {msg.role === 'system' ? (
                     <div className="w-full text-center my-4">
                       <span className="text-xs text-gray-500 font-medium px-3 py-1 bg-gray-900 rounded-full border border-gray-800">
                         {msg.content} • {msg.timestamp}
                       </span>
                     </div>
                  ) : (
                    <div className={`max-w-[80%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <span className="text-xs text-gray-500 mb-1.5 ml-1 mr-1">
                        {msg.role === 'user' ? MOCK_SESSION.prospect_name : 'AI Demo Agent'} • {msg.timestamp}
                      </span>
                      <div 
                        className={`p-4 rounded-2xl text-sm leading-relaxed ${
                          msg.role === 'user' 
                            ? 'bg-indigo-600 text-white rounded-tr-sm' 
                            : 'bg-gray-800 text-gray-100 rounded-tl-sm border border-gray-700'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  )}

                </div>
              ))}
            </div>
            
            <div className="p-4 border-t border-gray-800 bg-[#030712]/50 text-center text-xs text-gray-500 rounded-b-2xl">
              End of transcript. Sent to CRM via Webhook.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
