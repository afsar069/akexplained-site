-- Synthetic legacy table prerequisites for disposable Supabase only.
\set ON_ERROR_STOP on
CREATE TABLE public.attempts(id bigint PRIMARY KEY,user_id uuid NOT NULL,question_id text,topic_id text,is_correct boolean,source text,answered_at timestamptz,period_id text);
CREATE TABLE public.quiz_runs(id bigint PRIMARY KEY,user_id uuid NOT NULL,source text,bank_id text,level text,total_questions integer,answered integer,correct integer,completed_at timestamptz);
CREATE TABLE public.latest_cbt_results(user_id uuid PRIMARY KEY,set_id text,test_url text,review_url text,ended_at bigint,state jsonb);
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.latest_cbt_results ENABLE ROW LEVEL SECURITY;
