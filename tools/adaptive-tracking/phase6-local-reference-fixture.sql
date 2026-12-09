-- Disposable local prerequisite: minimal canonical reference schema.
-- Load real checked-in public taxonomy CSV; no hosted access or user records.
CREATE TABLE public.topics(id text PRIMARY KEY,name text NOT NULL,kind text NOT NULL CHECK(kind IN ('area','period','movement','writer','work','concept')),parent_id text REFERENCES public.topics(id) DEFERRABLE INITIALLY DEFERRED,area text);
CREATE TABLE public.exams(id text PRIMARY KEY,name text NOT NULL,kind text NOT NULL);
CREATE TABLE public.paper_catalog(set_id text PRIMARY KEY,exam_id text REFERENCES public.exams(id));
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paper_catalog ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.topics,public.exams,public.paper_catalog FROM PUBLIC,anon,authenticated,service_role;
INSERT INTO public.exams VALUES ('ugc-net','UGC NET','exam'),('gate','GATE','exam'),('cuet-pg','CUET-PG','exam'),('upsc-cse','UPSC CSE','exam'),('pgt','PGT','exam'),('tgt','TGT','exam'),('state-psc','State PSC','exam'),('ccsu-ba','CCS University Meerut - BA English','degree'),('ccsu-ma','CCS University Meerut - MA English','degree'),('du-ba','Delhi University - BA English','degree'),('du-ma','Delhi University - MA English','degree'),('amu-ba','Aligarh Muslim University - BA English','degree'),('amu-ma','Aligarh Muslim University - MA English','degree'),('ignou-ba','IGNOU - BA English','degree'),('ignou-ma','IGNOU - MA English','degree'),('literature-journey','Literature Journey','journey');
