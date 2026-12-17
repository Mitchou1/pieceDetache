ALTER TABLE company_membership ADD COLUMN active boolean NOT NULL DEFAULT true;
CREATE INDEX product_company_ref_idx ON product(company_id, ref);
CREATE UNIQUE INDEX product_ref_normalized ON product((company_id::text), upper(regexp_replace(ref,'[[:space:]-]','','g')));
DROP INDEX product_ref;
