-- Create clients table
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create demo_sessions table
CREATE TABLE IF NOT EXISTS public.demo_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    prospect_name TEXT,
    prospect_email TEXT,
    company TEXT,
    score INTEGER,
    intent TEXT CHECK (intent IN ('high', 'medium', 'low', null)),
    next_step TEXT CHECK (next_step IN ('book_call', 'self_serve', 'nurture', null)),
    duration_seconds INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create transcripts table
CREATE TABLE IF NOT EXISTS public.transcripts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.demo_sessions(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'replica', 'system')),
    content TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create agent_configs table
CREATE TABLE IF NOT EXISTS public.agent_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE UNIQUE,
    system_prompt TEXT,
    knowledge_base_text TEXT,
    qualification_questions JSONB DEFAULT '[]'::jsonb,
    avatar_style TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Set up Row Level Security (RLS)
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demo_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_configs ENABLE ROW LEVEL SECURITY;

-- Clients can only see and update their own record
CREATE POLICY "Clients can view own record" ON public.clients
    FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Clients can update own record" ON public.clients
    FOR UPDATE USING (auth.uid() = id);

-- Clients can only see and manage their own demo sessions
CREATE POLICY "Clients can view own demo sessions" ON public.demo_sessions
    FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "Clients can insert own demo sessions" ON public.demo_sessions
    FOR INSERT WITH CHECK (auth.uid() = client_id);
CREATE POLICY "Clients can update own demo sessions" ON public.demo_sessions
    FOR UPDATE USING (auth.uid() = client_id);
CREATE POLICY "Clients can delete own demo sessions" ON public.demo_sessions
    FOR DELETE USING (auth.uid() = client_id);

-- Clients can view transcripts for their own sessions
CREATE POLICY "Clients can view own session transcripts" ON public.transcripts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.demo_sessions ds
            WHERE ds.id = public.transcripts.session_id
            AND ds.client_id = auth.uid()
        )
    );
CREATE POLICY "Clients can insert own session transcripts" ON public.transcripts
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.demo_sessions ds
            WHERE ds.id = session_id
            AND ds.client_id = auth.uid()
        )
    );

-- Clients can view and manage their own agent config
CREATE POLICY "Clients can view own agent config" ON public.agent_configs
    FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "Clients can insert own agent config" ON public.agent_configs
    FOR INSERT WITH CHECK (auth.uid() = client_id);
CREATE POLICY "Clients can update own agent config" ON public.agent_configs
    FOR UPDATE USING (auth.uid() = client_id);

-- Trigger to create agent_config when a client is created
CREATE OR REPLACE FUNCTION public.handle_new_client()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.agent_configs (client_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_client_created
  AFTER INSERT ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_client();
