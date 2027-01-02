-- Run manually on the QA database only, after confirming the three record IDs.
-- Supply both psql variables, e.g. -v org_id=42 -v lead_ids='11,12,13'.
-- No hard deletes. A missing or changed record prevents the entire update.
WITH candidates AS (
  SELECT l.id
  FROM leads l JOIN organizations o ON o.id = l.organization_id
  WHERE o.id = :'org_id'::integer AND o.name = 'QA-TEST Org'
    AND l.id = ANY(string_to_array(:'lead_ids', ',')::integer[])
    AND l.deleted_at IS NULL AND l.converted = false AND l.status = 'NEW'
    AND l.lead_temperature = 'WARM'
    AND btrim(coalesce(l.lead_name, '')) IN ('', 'Unnamed Lead')
    AND btrim(concat(l.first_name, l.last_name, l.email, l.phone, l.company_name,
      l.job_title, l.website, l.industry, l.source, l.city, l.country, l.territory,
      l.annual_revenue, l.no_of_employees, l.facebook_lead_id)) = ''
  FOR UPDATE OF l
)
UPDATE leads SET deleted_at = now()
WHERE id IN (SELECT id FROM candidates) AND (SELECT count(*) FROM candidates) = 3
RETURNING id, organization_id, deleted_at;
