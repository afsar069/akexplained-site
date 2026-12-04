-- Migration: put seven World Literature writers under their own region node.
--
-- The owner approved this on 2026-12-04, right after approving the ten region nodes of
-- 20261204120000_add_world_literature_region_nodes.sql. Runs AFTER that one: the parents must exist.
--
-- Why: the nine writers under the area `world-literature` were put there one by one in
-- 20261030120000_add_writers_schools_and_world_literature.sql, because questions named them, at a time
-- when the area had no sub-structure to put them in. Now it has one, so each writer sits under the
-- region that is actually theirs, and the tree reads the way the site reads.
--
--   anton-chekhov ................... russian-literature
--   moliere ......................... french-literature
--   jean-bodel ...................... french-literature
--   jean-froissart .................. french-literature
--   francesco-petrarch .............. italian-literature
--   giovanni-pico-della-mirandola ... italian-literature
--   henrik-ibsen .................... scandinavian-literature
--
-- TWO ARE DELIBERATELY LEFT WHERE THEY ARE. Desiderius Erasmus and Hugh of Saint Victor wrote in
-- Latin and belong to no one region's literature, so moving either would say something untrue. They
-- stay directly under the area, which is what the area is for.
--
-- Nothing is added, renamed or removed, and NO ID CHANGES — only `parent_id`. Every `attempts` row,
-- every question's `topicId` and every `exam_topics` row keeps working exactly as before, because all
-- of them point at the id, not at the parent. `sort_order` is left alone too; it only orders siblings.
--
-- Idempotent: each update names the writer AND the parent it is moving away from, so a second run
-- matches no row and changes nothing. One transaction: all seven move, or none do.
-- Row count does not change: 1748 before, 1748 after.

begin;

update public.topics set parent_id = 'russian-literature'
 where id = 'anton-chekhov' and parent_id = 'world-literature';

update public.topics set parent_id = 'french-literature'
 where id in ('moliere', 'jean-bodel', 'jean-froissart') and parent_id = 'world-literature';

update public.topics set parent_id = 'italian-literature'
 where id in ('francesco-petrarch', 'giovanni-pico-della-mirandola') and parent_id = 'world-literature';

update public.topics set parent_id = 'scandinavian-literature'
 where id = 'henrik-ibsen' and parent_id = 'world-literature';

commit;

-- Check (run after): the first should still return 1748, the second should show the seven under their
-- regions and Erasmus and Hugh of Saint Victor still under the area, and the third 0.
--   select count(*) from public.topics;
--   select t.id, t.name, p.name as parent from public.topics t join public.topics p on p.id = t.parent_id
--     where t.kind = 'writer' and (p.id = 'world-literature' or p.parent_id = 'world-literature')
--     order by p.sort_order, t.id;
--   select count(*) from public.topics t where t.parent_id is not null
--     and not exists (select 1 from public.topics p where p.id = t.parent_id);
