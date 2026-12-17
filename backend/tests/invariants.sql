DO $check$
BEGIN
  IF (SELECT count(*) FROM pg_constraint WHERE connamespace='public'::regnamespace AND contype='f' AND convalidated)<>140
    OR (SELECT count(*) FROM pg_constraint WHERE connamespace='public'::regnamespace AND contype='c' AND convalidated)<>21
    OR (SELECT count(*) FROM pg_trigger WHERE tgname IN ('protect_moves','protect_audit') AND tgenabled='O' AND tgrelid IN ('audit_log'::regclass,'stock_movement'::regclass))<>2
    OR NOT EXISTS (SELECT FROM pg_index WHERE indexrelid='product_ref_normalized'::regclass AND indisunique AND indisvalid)
    OR EXISTS (SELECT FROM company_membership WHERE NOT active)
    THEN RAISE EXCEPTION 'Protections PostgreSQL ou adhésions manquantes'; END IF;
  IF (SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name<>'doctrine_migration_versions')<>60
    OR (SELECT count(*) FROM company)<>2
    OR (SELECT count(*) FROM product WHERE ref='001')<>2
    OR (SELECT count(*) FROM product_stock)<>15
    OR (SELECT count(*) FROM stock_movement)<>30
    OR EXISTS (SELECT FROM product_stock s WHERE physical IS DISTINCT FROM (SELECT sum(delta) FROM stock_movement WHERE stock=s.id))
    OR EXISTS (SELECT FROM commercial_document d WHERE total IS DISTINCT FROM (SELECT sum(total) FROM commercial_document_line WHERE document=d.id))
    OR EXISTS (SELECT FROM user_store_access a JOIN company_membership m ON m.id=a.membership JOIN role r ON r.id=m.role JOIN store s ON s.id=a.store WHERE r.name='Vendeur' AND s.name<>'A1')
    THEN RAISE EXCEPTION 'Incohérence des données de démonstration'; END IF;
  BEGIN
    UPDATE product SET ref='0-01' WHERE ref='002' AND company_id=md5('demo-A')::uuid;
    RAISE EXCEPTION 'Référence dupliquée acceptée';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    UPDATE warehouse SET store=(SELECT id FROM store WHERE name='B1') WHERE company_id=md5('demo-A')::uuid;
    RAISE EXCEPTION 'Dépôt interentreprises accepté';
  EXCEPTION WHEN foreign_key_violation THEN NULL; END;
  BEGIN
    UPDATE product_stock SET reserved=physical+1;
    RAISE EXCEPTION 'Surréservation acceptée';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    DELETE FROM stock_movement;
    RAISE EXCEPTION 'Suppression acceptée';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM<>'immutable history' THEN RAISE; END IF;
  END;
END $check$;

SELECT 'PARTFLOW_OK';
