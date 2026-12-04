-- Migration: add the ten World Literature region nodes (one per region card that is read in translation).
--
-- NOT APPLIED UNTIL THE OWNER APPROVES THESE TEN NODES (CLAUDE.md rule 11: invent no topics —
-- the owner supplies them; rule 9: Claude runs the SQL, but only after the owner's word).
--
-- Why: the World Literature series (CLAUDE.md rule 3, owner 2026-12-04) is a hub of region cards, each
-- opening its own page of chapters. The owner asked for the tagging to be planned and applied:
-- "agr taggigg nahi to tagging plan bnao or tag bhi karna hai uska structure bhi dekho".
-- A question in one of these regions needs a `periodId`, and the database accepts only a
-- `kind = 'period'` node (mcq_papers_check_body). The `world-literature` area had NO sub-structure at
-- all: just nine writer nodes sitting directly under it, added in
-- 20261030120000_add_writers_schools_and_world_literature.sql because questions named them.
--
-- Why only ten, when the hub has fourteen region cards: four of the regions already have a node.
-- African, Australian, Canadian and Caribbean literature are written in English, so they sit under the
-- area `new-literatures-in-english` as `kind = 'period'` nodes, with writers and works under them
-- (african-literature, australian-literature, canadian-literature, caribbean-literature). Those four
-- region cards tag to the nodes that already exist. NOTHING about them is touched, moved or duplicated.
-- The ten below are the traditions read in English translation, and they belong to this area.
--
-- Same pattern as the six Indian English nodes (20261124120000): the id is the region card's own slug
-- (_data/worldLiterature.js), the node sits directly under the area, and the name is the card's own name.
--
--   greek-literature .......... Greek Literature
--   roman-literature .......... Roman Literature
--   french-literature ......... French Literature
--   russian-literature ........ Russian Literature
--   german-literature ......... German Literature
--   italian-literature ........ Italian Literature
--   spanish-literature ........ Spanish and Latin American Literature
--   scandinavian-literature ... Scandinavian Literature
--   east-asian-literature ..... East Asian Literature
--   west-asian-literature ..... West Asian Literature
--
-- Nothing is moved or renamed. The nine writers already under the area (anton-chekhov,
-- desiderius-erasmus, francesco-petrarch, giovanni-pico-della-mirandola, henrik-ibsen,
-- hugh-of-saint-victor, jean-bodel, jean-froissart, moliere) stay exactly where they are, so every
-- question already tagged with one of them keeps its tag. Re-parenting them under their region would be
-- a change to live data and needs the owner's separate word; the Indian English change of 2026-11-24 left
-- its five genre nodes alone in the same way.
--
-- No writer or work node is added here. Writers come batch by batch, each name approved by the owner,
-- as the region articles and their question sets are made (rule 11). These ten are the structure only.
--
-- Source: supabase/data/taxonomy-world-literature.csv and taxonomy-master-reference.csv (the 10 new rows).
-- sort_order continues after the last World Literature row (8010); only siblings are ordered by it.
--
-- Runs AFTER 20261030120000_add_writers_schools_and_world_literature.sql. The parent
-- (world-literature) already exists.
-- Idempotent: `on conflict (id) do nothing`. One transaction: all 10 rows land, or none do.
-- Before: 1738 rows. After: 1748.

begin;

insert into public.topics (id, name, parent_id, kind, sort_order) values
  ('greek-literature', 'Greek Literature', 'world-literature', 'period', 8011),
  ('roman-literature', 'Roman Literature', 'world-literature', 'period', 8012),
  ('french-literature', 'French Literature', 'world-literature', 'period', 8013),
  ('russian-literature', 'Russian Literature', 'world-literature', 'period', 8014),
  ('german-literature', 'German Literature', 'world-literature', 'period', 8015),
  ('italian-literature', 'Italian Literature', 'world-literature', 'period', 8016),
  ('spanish-literature', 'Spanish and Latin American Literature', 'world-literature', 'period', 8017),
  ('scandinavian-literature', 'Scandinavian Literature', 'world-literature', 'period', 8018),
  ('east-asian-literature', 'East Asian Literature', 'world-literature', 'period', 8019),
  ('west-asian-literature', 'West Asian Literature', 'world-literature', 'period', 8020)
on conflict (id) do nothing;

commit;

-- Check (run after): the first should return 1748, the second 10 rows, the third 0.
--   select count(*) from public.topics;
--   select id, name, kind, parent_id from public.topics
--     where parent_id = 'world-literature' and kind = 'period' order by sort_order;
--   select count(*) from public.topics t
--     where t.parent_id is not null
--       and not exists (select 1 from public.topics p where p.id = t.parent_id);
