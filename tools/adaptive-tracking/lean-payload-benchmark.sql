-- Synthetic lean JSON comparison: no writes, no student data.
WITH cases AS (SELECT n, mode FROM (VALUES (50),(90),(100),(150)) sizes(n) CROSS JOIN (VALUES ('fixed'),('custom')) modes(mode)),
samples AS (
SELECT n,mode, jsonb_build_object('pick',jsonb_object_agg(i::text,i%5),
'spent',jsonb_object_agg(i::text,(i*7919)%180000),
'marked',jsonb_agg(i ORDER BY i) FILTER (WHERE i%11=0),
'seen',jsonb_agg(i ORDER BY i) FILTER (WHERE i%13<>0),
'questionIds',CASE WHEN mode='custom' THEN jsonb_agg('synthetic-question-'||lpad((i*3)::text,5,'0') ORDER BY i) ELSE NULL END) AS lean,
string_agg((i%5)::text,'' ORDER BY i) AS answers,
decode(string_agg(lpad(to_hex((i*7919)%180000),8,'0'),'' ORDER BY i),'hex') AS timing,
string_agg(CASE WHEN i%11=0 THEN '1' ELSE '0' END,'' ORDER BY i)::bit varying AS marked,
string_agg(CASE WHEN i%13<>0 THEN '1' ELSE '0' END,'' ORDER BY i)::bit varying AS seen,
CASE WHEN mode='custom' THEN decode(string_agg(lpad(to_hex(i*3),8,'0'),'' ORDER BY i),'hex') END AS order_refs
FROM cases CROSS JOIN LATERAL generate_series(1,n) i GROUP BY n,mode),
bytes AS (SELECT n,mode,pg_column_size(lean) lean_jsonb_bytes,pg_column_size(answers)+pg_column_size(timing)+pg_column_size(marked)+pg_column_size(seen)+coalesce(pg_column_size(order_refs),0) compact_bytes FROM samples)
SELECT *,round(100.0*(1-compact_bytes::numeric/lean_jsonb_bytes),2) lean_payload_saving_pct FROM bytes ORDER BY n,mode;
