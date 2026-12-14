-- Phase 2: read-only synthetic payload benchmark. No DDL or production records.
WITH cases AS (
  SELECT n, mode FROM (VALUES (50),(90),(100),(150)) sizes(n)
  CROSS JOIN (VALUES ('fixed'),('custom')) modes(mode)
), samples AS (
  SELECT n,mode, jsonb_agg(jsonb_build_object('question_id','synthetic-question-'||lpad(i::text,5,'0'),
    'answer',i%5,'elapsed_ms',(i*7919)%180000,'marked',i%11=0,'seen',i%13<>0)
    ORDER BY i) AS detail,
    string_agg((i%5)::text,'' ORDER BY i) AS answers,
    decode(string_agg(lpad(to_hex((i*7919)%180000),8,'0'),'' ORDER BY i),'hex') AS timing,
    string_agg(CASE WHEN i%11=0 THEN '1' ELSE '0' END,'' ORDER BY i)::bit varying AS marked,
    string_agg(CASE WHEN i%13<>0 THEN '1' ELSE '0' END,'' ORDER BY i)::bit varying AS seen,
    CASE WHEN mode='custom' THEN decode(string_agg(lpad(to_hex(i*3),8,'0'),'' ORDER BY i),'hex') ELSE NULL END AS order_refs
  FROM cases CROSS JOIN LATERAL generate_series(1,n) i GROUP BY n,mode
), bytes AS (
  SELECT n,mode,pg_column_size(detail) AS jsonb_payload_bytes,
  pg_column_size(answers)+pg_column_size(timing)+pg_column_size(marked)+pg_column_size(seen)+coalesce(pg_column_size(order_refs),0) AS compact_payload_bytes
  FROM samples
)
SELECT *, round(100.0*(1-compact_payload_bytes::numeric/jsonb_payload_bytes),2) AS payload_saving_pct,
round(100.0*(1-(compact_payload_bytes+200)::numeric/(jsonb_payload_bytes+200)),2) AS illustrative_saving_with_200_common_bytes_pct
FROM bytes ORDER BY n,mode;
