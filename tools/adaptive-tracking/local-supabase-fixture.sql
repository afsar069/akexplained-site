-- Synthetic dependencies only, never apply this file to production.
CREATE TABLE public.passes(user_id uuid NOT NULL REFERENCES auth.users(id),starts_at timestamptz NOT NULL,ends_at timestamptz NOT NULL);
CREATE TABLE public.site_access(free_trial_until timestamptz);
CREATE TABLE public.mcq_papers(set_id text,level text,access text,status text,rev integer NOT NULL DEFAULT 1,body jsonb NOT NULL DEFAULT '{}'::jsonb,PRIMARY KEY(set_id,level));
ALTER TABLE public.passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mcq_papers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.passes,public.site_access,public.mcq_papers FROM PUBLIC,anon,authenticated;
REVOKE ALL ON public.passes,public.site_access,public.mcq_papers FROM service_role;
REVOKE SELECT ON auth.users FROM service_role;
