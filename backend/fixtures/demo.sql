DO $demo$
DECLARE
  x text; r text; code text; c uuid; u uuid; owner_id uuid; seller uuid; st uuid; wh uuid;
  cat uuid; brand uuid; prod uuid; cust uuid; doc uuid; stock_id uuid; op uuid; rid uuid;
BEGIN
 FOREACH x IN ARRAY ARRAY['A','B'] LOOP
  c:=md5('demo-'||x)::uuid;
  IF EXISTS(SELECT FROM company WHERE id=c) THEN CONTINUE; END IF;
  INSERT INTO company(id,name) VALUES(c,'Garage Démo '||x);
  FOREACH r IN ARRAY ARRAY['Propriétaire','Administrateur','Responsable magasin','Vendeur','Magasinier','Comptable'] LOOP
   rid:=gen_random_uuid();
   INSERT INTO role(id,company_id,name) VALUES(rid,c,r);
   IF r IN ('Propriétaire','Vendeur') THEN
    FOREACH code IN ARRAY ARRAY['stores','warehouses','products','categories','brands','customers','stocks','dashboard/summary','suppliers'] LOOP
     IF code='suppliers' AND r='Vendeur' THEN CONTINUE; END IF;
     INSERT INTO permission(id,company_id,role,code) VALUES(gen_random_uuid(),c,rid,code);
    END LOOP;
    IF r='Vendeur' AND x='B' THEN CONTINUE; END IF;
    u:=gen_random_uuid();
    INSERT INTO app_user(id,email,token_hash) VALUES(u,r||x||'@example.invalid',
      CASE WHEN x='B' THEN '__SECOND__' WHEN r='Vendeur' THEN '__SELLER__' ELSE '__OWNER__' END);
    INSERT INTO company_membership(id,company_id,member,role) VALUES(gen_random_uuid(),c,u,rid) RETURNING id INTO owner_id;
   END IF;
  END LOOP;
  SELECT id INTO owner_id FROM company_membership WHERE company_id=c AND role IN (SELECT id FROM role WHERE company_id=c AND name='Propriétaire');
  SELECT id INTO seller FROM company_membership WHERE company_id=c AND role IN (SELECT id FROM role WHERE company_id=c AND name='Vendeur');
  INSERT INTO customer(id,company_id,name,code,terms) VALUES(gen_random_uuid(),c,'Garage '||x,'C01','{}') RETURNING id INTO cust;
  INSERT INTO supplier(id,company_id,name,code,terms) VALUES(gen_random_uuid(),c,'Distribution '||x,'S01','{}');
  INSERT INTO product_category(id,company_id,name) VALUES(gen_random_uuid(),c,'Filtration') RETURNING id INTO cat;
  INSERT INTO product_brand(id,company_id,name) VALUES(gen_random_uuid(),c,'Marque '||x) RETURNING id INTO brand;
  FOR i IN 1..(CASE WHEN x='A' THEN 3 ELSE 2 END) LOOP
   INSERT INTO store(id,company_id,name) VALUES(gen_random_uuid(),c,x||i) RETURNING id INTO st;
   INSERT INTO user_store_access(id,company_id,membership,store) VALUES(gen_random_uuid(),c,owner_id,st);
   IF seller IS NOT NULL AND i=1 THEN
    INSERT INTO user_store_access(id,company_id,membership,store) VALUES(gen_random_uuid(),c,seller,st);
   END IF;
   INSERT INTO warehouse(id,company_id,store,name) VALUES(gen_random_uuid(),c,st,'Dépôt '||x||i) RETURNING id INTO wh;
   INSERT INTO commercial_document(id,company_id,kind,number,status,warehouse,actor,customer,net,total,details)
    VALUES(gen_random_uuid(),c,'FA','FA-'||i,'Validé',wh,owner_id,cust,30000,35700,'{}') RETURNING id INTO doc;
   FOR j IN 1..3 LOOP
    IF i=1 THEN
     INSERT INTO product(id,company_id,ref,name,category,brand,price,archived,details)
      VALUES(gen_random_uuid(),c,'00'||j,'Filtre '||x||j,cat,brand,35700,false,'{}');
    END IF;
    SELECT id INTO prod FROM product WHERE company_id=c AND ref='00'||j;
    INSERT INTO product_stock(id,company_id,product,warehouse,physical,reserved,transit,quarantine,average,version)
     VALUES(gen_random_uuid(),c,prod,wh,10*i+ascii(x)-65,0,0,0,20.0000000,1) RETURNING id INTO stock_id;
    INSERT INTO operation(id,company_id,key_code,digest,result) VALUES(gen_random_uuid(),c,stock_id::text,'demo','{}') RETURNING id INTO op;
    INSERT INTO stock_movement(id,company_id,stock,operation,actor,kind,before_qty,delta,after_qty,cost,reason)
     SELECT gen_random_uuid(),c,stock_id,op,owner_id,'INITIAL_STOCK',0,physical+1,physical+1,20,'Démo' FROM product_stock WHERE id=stock_id;
    INSERT INTO stock_movement(id,company_id,stock,operation,actor,kind,before_qty,delta,after_qty,cost,reason,document)
     SELECT gen_random_uuid(),c,stock_id,op,owner_id,'SALE',physical+1,-1,physical,20,'Démo',doc FROM product_stock WHERE id=stock_id;
    INSERT INTO commercial_document_line(id,company_id,document,product,quantity,unit_price,discount,vat,net,total,cost,snapshot)
     VALUES(gen_random_uuid(),c,doc,prod,1,10000,0,19,10000,11900,20,'{}');
   END LOOP;
   INSERT INTO account_entry(id,company_id,customer,document,kind,amount,remaining,credit)
    VALUES(gen_random_uuid(),c,cust,doc,'Facture',35700,35700,false);
  END LOOP;
 END LOOP;
END $demo$;
