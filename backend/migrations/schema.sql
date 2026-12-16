CREATE TABLE company (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  name text NOT NULL
);
CREATE TABLE store (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  name text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE warehouse (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  store uuid NOT NULL,
  name text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE warehouse_location (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  warehouse uuid NOT NULL,
  code text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE company_settings (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  currency text NOT NULL,
  timezone text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE subscription_plan (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  name text NOT NULL
);
CREATE TABLE subscription (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  plan uuid NOT NULL,
  expires timestamptz(0) NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE app_user (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  email text NOT NULL,
  token_hash text NOT NULL
);
CREATE TABLE role (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  name text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE permission (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  role uuid NOT NULL,
  code text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE company_membership (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  member uuid NOT NULL,
  role uuid NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE user_store_access (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  membership uuid NOT NULL,
  store uuid NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE audit_log (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  actor uuid NOT NULL,
  action text NOT NULL,
  payload jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_category (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  name text NOT NULL,
  parent uuid,
  UNIQUE(company_id,id)
);
CREATE TABLE product_brand (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  name text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  ref text NOT NULL,
  name text NOT NULL,
  category uuid NOT NULL,
  brand uuid NOT NULL,
  price bigint NOT NULL,
  archived boolean NOT NULL,
  details jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_reference (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  product uuid NOT NULL,
  kind text NOT NULL,
  code text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_barcode (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  product uuid NOT NULL,
  code text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_image (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  product uuid NOT NULL,
  url text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_attribute (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  category uuid NOT NULL,
  name text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_attribute_value (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  product uuid NOT NULL,
  attribute uuid NOT NULL,
  value text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_compatibility (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  product uuid NOT NULL,
  source text NOT NULL,
  vehicle jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_price (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  product uuid NOT NULL,
  tariff text NOT NULL,
  amount bigint NOT NULL,
  vat numeric(28,7) NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_price_history (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  product uuid NOT NULL,
  amount bigint NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_supplier (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  product uuid NOT NULL,
  supplier uuid NOT NULL,
  ref text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE supplier_offer (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  link uuid NOT NULL,
  cost numeric(28,7) NOT NULL,
  fees bigint NOT NULL,
  minimum integer NOT NULL,
  available integer,
  UNIQUE(company_id,id)
);
CREATE TABLE operation (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  key_code text NOT NULL,
  digest text NOT NULL,
  result jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE product_stock (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  product uuid NOT NULL,
  warehouse uuid NOT NULL,
  location uuid,
  physical integer NOT NULL,
  reserved integer NOT NULL,
  transit integer NOT NULL,
  quarantine integer NOT NULL,
  average numeric(28,7) NOT NULL,
  version integer NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE stock_movement (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  stock uuid NOT NULL,
  operation uuid NOT NULL,
  actor uuid NOT NULL,
  kind text NOT NULL,
  before_qty integer NOT NULL,
  delta integer NOT NULL,
  after_qty integer NOT NULL,
  cost numeric(28,7) NOT NULL,
  reason text NOT NULL,
  document uuid,
  UNIQUE(company_id,id)
);
CREATE TABLE stock_reservation (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  stock uuid NOT NULL,
  line uuid,
  quantity integer NOT NULL,
  released integer NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE stock_transfer (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  origin uuid NOT NULL,
  destination uuid NOT NULL,
  status text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE stock_transfer_item (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  transfer uuid NOT NULL,
  product uuid NOT NULL,
  quantity integer NOT NULL,
  received integer NOT NULL,
  cost numeric(28,7) NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE inventory_session (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  warehouse uuid NOT NULL,
  status text NOT NULL,
  blind boolean NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE inventory_item (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  session uuid NOT NULL,
  product uuid NOT NULL,
  expected integer NOT NULL,
  counted integer,
  version integer NOT NULL,
  reason text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE stock_alert (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  stock uuid NOT NULL,
  kind text NOT NULL,
  threshold integer NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE lost_demand (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  warehouse uuid NOT NULL,
  product uuid,
  query_text text NOT NULL,
  quantity integer NOT NULL,
  reason text NOT NULL,
  status text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE customer (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  terms jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE customer_address (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  customer uuid NOT NULL,
  address text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE customer_vehicle (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  customer uuid NOT NULL,
  details jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE customer_price_list (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  customer uuid,
  product uuid,
  rules jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE document_counter (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  kind text NOT NULL,
  period text NOT NULL,
  last_number bigint NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE commercial_document (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  kind text NOT NULL,
  number text NOT NULL,
  status text NOT NULL,
  warehouse uuid NOT NULL,
  actor uuid NOT NULL,
  customer uuid,
  supplier uuid,
  net bigint NOT NULL,
  total bigint NOT NULL,
  due date,
  details jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE commercial_document_line (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  document uuid NOT NULL,
  product uuid NOT NULL,
  quantity integer NOT NULL,
  unit_price bigint NOT NULL,
  discount numeric(28,7) NOT NULL,
  vat numeric(28,7) NOT NULL,
  net bigint NOT NULL,
  total bigint NOT NULL,
  cost numeric(28,7) NOT NULL,
  snapshot jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE document_link (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  source_line uuid NOT NULL,
  target_line uuid NOT NULL,
  quantity integer NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE customer_return (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  line uuid NOT NULL,
  credit uuid,
  quantity integer NOT NULL,
  destination text NOT NULL,
  reason text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE supplier (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  terms jsonb NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE supplier_contact (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  supplier uuid NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE supplier_return (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  line uuid NOT NULL,
  credit uuid,
  quantity integer NOT NULL,
  reason text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE account_entry (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  customer uuid,
  supplier uuid,
  document uuid,
  kind text NOT NULL,
  amount bigint NOT NULL,
  remaining bigint NOT NULL,
  credit boolean NOT NULL,
  reversal uuid,
  UNIQUE(company_id,id)
);
CREATE TABLE payment (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  entry uuid NOT NULL,
  method text NOT NULL,
  amount bigint NOT NULL,
  operation uuid NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE payment_allocation (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  credit uuid NOT NULL,
  debt uuid NOT NULL,
  amount bigint NOT NULL,
  operation uuid NOT NULL,
  cancelled boolean NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE customer_advance (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  payment uuid NOT NULL,
  customer uuid NOT NULL,
  amount bigint NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE supplier_advance (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  payment uuid NOT NULL,
  supplier uuid NOT NULL,
  amount bigint NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE due_date (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  entry uuid NOT NULL,
  due date NOT NULL,
  amount bigint NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE cash_register (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  store uuid NOT NULL,
  name text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE cash_session (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  register uuid NOT NULL,
  actor uuid NOT NULL,
  opening bigint NOT NULL,
  counted bigint,
  closed timestamptz(0),
  reason text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE cash_movement (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  session uuid NOT NULL,
  payment uuid,
  kind text NOT NULL,
  amount bigint NOT NULL,
  reason text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE cheque (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  payment uuid NOT NULL,
  bank text NOT NULL,
  ref text NOT NULL,
  status text NOT NULL,
  expected date NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE expense_category (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  name text NOT NULL,
  UNIQUE(company_id,id)
);
CREATE TABLE expense (
  id uuid PRIMARY KEY,
  created_at timestamptz(0) NOT NULL DEFAULT now(),
  company_id uuid NOT NULL,
  category uuid NOT NULL,
  store uuid NOT NULL,
  amount bigint NOT NULL,
  method text NOT NULL,
  attachment text NOT NULL,
  UNIQUE(company_id,id)
);
ALTER TABLE store ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE warehouse ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE warehouse ADD FOREIGN KEY (company_id, store) REFERENCES store (company_id, id);
CREATE INDEX ON warehouse (company_id,store);
ALTER TABLE warehouse_location ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE warehouse_location ADD FOREIGN KEY (company_id, warehouse) REFERENCES warehouse (company_id, id);
CREATE INDEX ON warehouse_location (company_id,warehouse);
ALTER TABLE company_settings ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE subscription ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE subscription ADD FOREIGN KEY (plan) REFERENCES subscription_plan (id);
CREATE INDEX ON subscription (company_id,plan);
ALTER TABLE role ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE permission ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE permission ADD FOREIGN KEY (company_id, role) REFERENCES role (company_id, id);
CREATE INDEX ON permission (company_id,role);
ALTER TABLE company_membership ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE company_membership ADD FOREIGN KEY (member) REFERENCES app_user (id);
CREATE INDEX ON company_membership (company_id,member);
ALTER TABLE company_membership ADD FOREIGN KEY (company_id, role) REFERENCES role (company_id, id);
CREATE INDEX ON company_membership (company_id,role);
ALTER TABLE user_store_access ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE user_store_access ADD FOREIGN KEY (company_id, membership) REFERENCES company_membership (company_id, id);
CREATE INDEX ON user_store_access (company_id,membership);
ALTER TABLE user_store_access ADD FOREIGN KEY (company_id, store) REFERENCES store (company_id, id);
CREATE INDEX ON user_store_access (company_id,store);
ALTER TABLE audit_log ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE audit_log ADD FOREIGN KEY (company_id, actor) REFERENCES company_membership (company_id, id);
CREATE INDEX ON audit_log (company_id,actor);
ALTER TABLE product_category ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_category ADD FOREIGN KEY (company_id, parent) REFERENCES product_category (company_id, id);
CREATE INDEX ON product_category (company_id,parent);
ALTER TABLE product_brand ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product ADD FOREIGN KEY (company_id, category) REFERENCES product_category (company_id, id);
CREATE INDEX ON product (company_id,category);
ALTER TABLE product ADD FOREIGN KEY (company_id, brand) REFERENCES product_brand (company_id, id);
CREATE INDEX ON product (company_id,brand);
ALTER TABLE product_reference ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_reference ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON product_reference (company_id,product);
ALTER TABLE product_barcode ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_barcode ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON product_barcode (company_id,product);
ALTER TABLE product_image ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_image ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON product_image (company_id,product);
ALTER TABLE product_attribute ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_attribute ADD FOREIGN KEY (company_id, category) REFERENCES product_category (company_id, id);
CREATE INDEX ON product_attribute (company_id,category);
ALTER TABLE product_attribute_value ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_attribute_value ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON product_attribute_value (company_id,product);
ALTER TABLE product_attribute_value ADD FOREIGN KEY (company_id, attribute) REFERENCES product_attribute (company_id, id);
CREATE INDEX ON product_attribute_value (company_id,attribute);
ALTER TABLE product_compatibility ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_compatibility ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON product_compatibility (company_id,product);
ALTER TABLE product_price ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_price ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON product_price (company_id,product);
ALTER TABLE product_price_history ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_price_history ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON product_price_history (company_id,product);
ALTER TABLE product_supplier ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_supplier ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON product_supplier (company_id,product);
ALTER TABLE product_supplier ADD FOREIGN KEY (company_id, supplier) REFERENCES supplier (company_id, id);
CREATE INDEX ON product_supplier (company_id,supplier);
ALTER TABLE supplier_offer ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE supplier_offer ADD FOREIGN KEY (company_id, link) REFERENCES product_supplier (company_id, id);
CREATE INDEX ON supplier_offer (company_id,link);
ALTER TABLE operation ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_stock ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE product_stock ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON product_stock (company_id,product);
ALTER TABLE product_stock ADD FOREIGN KEY (company_id, warehouse) REFERENCES warehouse (company_id, id);
CREATE INDEX ON product_stock (company_id,warehouse);
ALTER TABLE product_stock ADD FOREIGN KEY (company_id, location) REFERENCES warehouse_location (company_id, id);
CREATE INDEX ON product_stock (company_id,location);
ALTER TABLE stock_movement ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE stock_movement ADD FOREIGN KEY (company_id, stock) REFERENCES product_stock (company_id, id);
CREATE INDEX ON stock_movement (company_id,stock);
ALTER TABLE stock_movement ADD FOREIGN KEY (company_id, operation) REFERENCES operation (company_id, id);
CREATE INDEX ON stock_movement (company_id,operation);
ALTER TABLE stock_movement ADD FOREIGN KEY (company_id, actor) REFERENCES company_membership (company_id, id);
CREATE INDEX ON stock_movement (company_id,actor);
ALTER TABLE stock_movement ADD FOREIGN KEY (company_id, document) REFERENCES commercial_document (company_id, id);
CREATE INDEX ON stock_movement (company_id,document);
ALTER TABLE stock_reservation ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE stock_reservation ADD FOREIGN KEY (company_id, stock) REFERENCES product_stock (company_id, id);
CREATE INDEX ON stock_reservation (company_id,stock);
ALTER TABLE stock_reservation ADD FOREIGN KEY (company_id, line) REFERENCES commercial_document_line (company_id, id);
CREATE INDEX ON stock_reservation (company_id,line);
ALTER TABLE stock_transfer ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE stock_transfer ADD FOREIGN KEY (company_id, origin) REFERENCES warehouse (company_id, id);
CREATE INDEX ON stock_transfer (company_id,origin);
ALTER TABLE stock_transfer ADD FOREIGN KEY (company_id, destination) REFERENCES warehouse (company_id, id);
CREATE INDEX ON stock_transfer (company_id,destination);
ALTER TABLE stock_transfer_item ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE stock_transfer_item ADD FOREIGN KEY (company_id, transfer) REFERENCES stock_transfer (company_id, id);
CREATE INDEX ON stock_transfer_item (company_id,transfer);
ALTER TABLE stock_transfer_item ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON stock_transfer_item (company_id,product);
ALTER TABLE inventory_session ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE inventory_session ADD FOREIGN KEY (company_id, warehouse) REFERENCES warehouse (company_id, id);
CREATE INDEX ON inventory_session (company_id,warehouse);
ALTER TABLE inventory_item ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE inventory_item ADD FOREIGN KEY (company_id, session) REFERENCES inventory_session (company_id, id);
CREATE INDEX ON inventory_item (company_id,session);
ALTER TABLE inventory_item ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON inventory_item (company_id,product);
ALTER TABLE stock_alert ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE stock_alert ADD FOREIGN KEY (company_id, stock) REFERENCES product_stock (company_id, id);
CREATE INDEX ON stock_alert (company_id,stock);
ALTER TABLE lost_demand ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE lost_demand ADD FOREIGN KEY (company_id, warehouse) REFERENCES warehouse (company_id, id);
CREATE INDEX ON lost_demand (company_id,warehouse);
ALTER TABLE lost_demand ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON lost_demand (company_id,product);
ALTER TABLE customer ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE customer_address ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE customer_address ADD FOREIGN KEY (company_id, customer) REFERENCES customer (company_id, id);
CREATE INDEX ON customer_address (company_id,customer);
ALTER TABLE customer_vehicle ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE customer_vehicle ADD FOREIGN KEY (company_id, customer) REFERENCES customer (company_id, id);
CREATE INDEX ON customer_vehicle (company_id,customer);
ALTER TABLE customer_price_list ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE customer_price_list ADD FOREIGN KEY (company_id, customer) REFERENCES customer (company_id, id);
CREATE INDEX ON customer_price_list (company_id,customer);
ALTER TABLE customer_price_list ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON customer_price_list (company_id,product);
ALTER TABLE document_counter ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE commercial_document ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE commercial_document ADD FOREIGN KEY (company_id, warehouse) REFERENCES warehouse (company_id, id);
CREATE INDEX ON commercial_document (company_id,warehouse);
ALTER TABLE commercial_document ADD FOREIGN KEY (company_id, actor) REFERENCES company_membership (company_id, id);
CREATE INDEX ON commercial_document (company_id,actor);
ALTER TABLE commercial_document ADD FOREIGN KEY (company_id, customer) REFERENCES customer (company_id, id);
CREATE INDEX ON commercial_document (company_id,customer);
ALTER TABLE commercial_document ADD FOREIGN KEY (company_id, supplier) REFERENCES supplier (company_id, id);
CREATE INDEX ON commercial_document (company_id,supplier);
ALTER TABLE commercial_document_line ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE commercial_document_line ADD FOREIGN KEY (company_id, document) REFERENCES commercial_document (company_id, id);
CREATE INDEX ON commercial_document_line (company_id,document);
ALTER TABLE commercial_document_line ADD FOREIGN KEY (company_id, product) REFERENCES product (company_id, id);
CREATE INDEX ON commercial_document_line (company_id,product);
ALTER TABLE document_link ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE document_link ADD FOREIGN KEY (company_id, source_line) REFERENCES commercial_document_line (company_id, id);
CREATE INDEX ON document_link (company_id,source_line);
ALTER TABLE document_link ADD FOREIGN KEY (company_id, target_line) REFERENCES commercial_document_line (company_id, id);
CREATE INDEX ON document_link (company_id,target_line);
ALTER TABLE customer_return ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE customer_return ADD FOREIGN KEY (company_id, line) REFERENCES commercial_document_line (company_id, id);
CREATE INDEX ON customer_return (company_id,line);
ALTER TABLE customer_return ADD FOREIGN KEY (company_id, credit) REFERENCES commercial_document (company_id, id);
CREATE INDEX ON customer_return (company_id,credit);
ALTER TABLE supplier ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE supplier_contact ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE supplier_contact ADD FOREIGN KEY (company_id, supplier) REFERENCES supplier (company_id, id);
CREATE INDEX ON supplier_contact (company_id,supplier);
ALTER TABLE supplier_return ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE supplier_return ADD FOREIGN KEY (company_id, line) REFERENCES commercial_document_line (company_id, id);
CREATE INDEX ON supplier_return (company_id,line);
ALTER TABLE supplier_return ADD FOREIGN KEY (company_id, credit) REFERENCES commercial_document (company_id, id);
CREATE INDEX ON supplier_return (company_id,credit);
ALTER TABLE account_entry ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE account_entry ADD FOREIGN KEY (company_id, customer) REFERENCES customer (company_id, id);
CREATE INDEX ON account_entry (company_id,customer);
ALTER TABLE account_entry ADD FOREIGN KEY (company_id, supplier) REFERENCES supplier (company_id, id);
CREATE INDEX ON account_entry (company_id,supplier);
ALTER TABLE account_entry ADD FOREIGN KEY (company_id, document) REFERENCES commercial_document (company_id, id);
CREATE INDEX ON account_entry (company_id,document);
ALTER TABLE account_entry ADD FOREIGN KEY (company_id, reversal) REFERENCES account_entry (company_id, id);
CREATE INDEX ON account_entry (company_id,reversal);
ALTER TABLE payment ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE payment ADD FOREIGN KEY (company_id, entry) REFERENCES account_entry (company_id, id);
CREATE INDEX ON payment (company_id,entry);
ALTER TABLE payment ADD FOREIGN KEY (company_id, operation) REFERENCES operation (company_id, id);
CREATE INDEX ON payment (company_id,operation);
ALTER TABLE payment_allocation ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE payment_allocation ADD FOREIGN KEY (company_id, credit) REFERENCES account_entry (company_id, id);
CREATE INDEX ON payment_allocation (company_id,credit);
ALTER TABLE payment_allocation ADD FOREIGN KEY (company_id, debt) REFERENCES account_entry (company_id, id);
CREATE INDEX ON payment_allocation (company_id,debt);
ALTER TABLE payment_allocation ADD FOREIGN KEY (company_id, operation) REFERENCES operation (company_id, id);
CREATE INDEX ON payment_allocation (company_id,operation);
ALTER TABLE customer_advance ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE customer_advance ADD FOREIGN KEY (company_id, payment) REFERENCES payment (company_id, id);
CREATE INDEX ON customer_advance (company_id,payment);
ALTER TABLE customer_advance ADD FOREIGN KEY (company_id, customer) REFERENCES customer (company_id, id);
CREATE INDEX ON customer_advance (company_id,customer);
ALTER TABLE supplier_advance ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE supplier_advance ADD FOREIGN KEY (company_id, payment) REFERENCES payment (company_id, id);
CREATE INDEX ON supplier_advance (company_id,payment);
ALTER TABLE supplier_advance ADD FOREIGN KEY (company_id, supplier) REFERENCES supplier (company_id, id);
CREATE INDEX ON supplier_advance (company_id,supplier);
ALTER TABLE due_date ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE due_date ADD FOREIGN KEY (company_id, entry) REFERENCES account_entry (company_id, id);
CREATE INDEX ON due_date (company_id,entry);
ALTER TABLE cash_register ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE cash_register ADD FOREIGN KEY (company_id, store) REFERENCES store (company_id, id);
CREATE INDEX ON cash_register (company_id,store);
ALTER TABLE cash_session ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE cash_session ADD FOREIGN KEY (company_id, register) REFERENCES cash_register (company_id, id);
CREATE INDEX ON cash_session (company_id,register);
ALTER TABLE cash_session ADD FOREIGN KEY (company_id, actor) REFERENCES company_membership (company_id, id);
CREATE INDEX ON cash_session (company_id,actor);
ALTER TABLE cash_movement ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE cash_movement ADD FOREIGN KEY (company_id, session) REFERENCES cash_session (company_id, id);
CREATE INDEX ON cash_movement (company_id,session);
ALTER TABLE cash_movement ADD FOREIGN KEY (company_id, payment) REFERENCES payment (company_id, id);
CREATE INDEX ON cash_movement (company_id,payment);
ALTER TABLE cheque ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE cheque ADD FOREIGN KEY (company_id, payment) REFERENCES payment (company_id, id);
CREATE INDEX ON cheque (company_id,payment);
ALTER TABLE expense_category ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE expense ADD FOREIGN KEY (company_id) REFERENCES company (id);

ALTER TABLE expense ADD FOREIGN KEY (company_id, category) REFERENCES expense_category (company_id, id);
CREATE INDEX ON expense (company_id,category);
ALTER TABLE expense ADD FOREIGN KEY (company_id, store) REFERENCES store (company_id, id);
CREATE INDEX ON expense (company_id,store);
ALTER TABLE app_user ADD UNIQUE(email), ADD UNIQUE(token_hash);
ALTER TABLE company_membership ADD UNIQUE(company_id,member);
ALTER TABLE user_store_access ADD UNIQUE(company_id,membership,store);
ALTER TABLE permission ADD UNIQUE(company_id,role,code);
ALTER TABLE role ADD UNIQUE(company_id,name);
ALTER TABLE company_settings ADD UNIQUE(company_id);
ALTER TABLE product ADD CHECK(price>=0 AND btrim(ref)<>'');
CREATE UNIQUE INDEX product_ref ON product(company_id,upper(regexp_replace(ref,'[[:space:]-]','','g')));
ALTER TABLE product_barcode ADD UNIQUE(company_id,code);
ALTER TABLE product_supplier ADD UNIQUE(company_id,supplier,ref);
ALTER TABLE customer ADD UNIQUE(company_id,code);
ALTER TABLE supplier ADD UNIQUE(company_id,code);
ALTER TABLE operation ADD UNIQUE(company_id,key_code);
ALTER TABLE warehouse_location ADD UNIQUE(company_id,warehouse,id);
ALTER TABLE product_stock ADD UNIQUE(company_id,warehouse,product),
 ADD FOREIGN KEY(company_id,warehouse,location) REFERENCES warehouse_location(company_id,warehouse,id),
 ADD CHECK(physical>=reserved AND reserved>=0 AND transit>=0 AND quarantine>=0 AND average>=0 AND version>=0);
ALTER TABLE stock_movement ADD UNIQUE(company_id,operation,stock,kind),
 ADD CHECK(before_qty>=0 AND after_qty>=0 AND delta<>0 AND before_qty::bigint+delta=after_qty AND cost>=0);
CREATE INDEX ON stock_movement(company_id,stock,created_at);
CREATE FUNCTION forbid_edit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'immutable history'; END $$;
CREATE TRIGGER protect_moves BEFORE UPDATE OR DELETE ON stock_movement FOR EACH ROW EXECUTE FUNCTION forbid_edit();
CREATE TRIGGER protect_audit BEFORE UPDATE OR DELETE ON audit_log FOR EACH ROW EXECUTE FUNCTION forbid_edit();
ALTER TABLE stock_transfer ADD CHECK(origin<>destination);
ALTER TABLE stock_transfer_item ADD CHECK(quantity>0 AND received BETWEEN 0 AND quantity);
ALTER TABLE stock_reservation ADD CHECK(quantity>0 AND released BETWEEN 0 AND quantity);
ALTER TABLE inventory_item ADD UNIQUE(company_id,session,product), ADD CHECK(expected>=0 AND counted>=0);
ALTER TABLE document_counter ADD UNIQUE(company_id,kind,period), ADD CHECK(last_number>0);
ALTER TABLE commercial_document ADD UNIQUE(company_id,kind,number),
 ADD CHECK(kind IN ('DV','CC','BL','FA','AV','BC','BR','FF','AF','POS') AND net>=0 AND total>=net
 AND (supplier IS NOT NULL)=(kind IN ('BC','BR','FF','AF')) AND (customer IS NOT NULL OR supplier IS NOT NULL OR kind='POS') AND num_nonnulls(customer,supplier)<=1);
CREATE INDEX ON commercial_document(company_id,created_at,kind);
ALTER TABLE commercial_document_line ADD CHECK(quantity>0 AND discount BETWEEN 0 AND 100 AND vat>=0 AND unit_price>=0 AND total>=net AND net>=0 AND cost>=0);
ALTER TABLE document_link ADD UNIQUE(company_id,source_line,target_line), ADD CHECK(source_line<>target_line AND quantity>0);
ALTER TABLE customer_return ADD CHECK(quantity>0);
ALTER TABLE supplier_return ADD CHECK(quantity>0);
ALTER TABLE account_entry ADD CHECK(num_nonnulls(customer,supplier)=1 AND amount>0 AND remaining BETWEEN 0 AND amount), ADD UNIQUE(company_id,reversal);
ALTER TABLE payment ADD UNIQUE(company_id,entry), ADD CHECK(amount>0);
ALTER TABLE payment_allocation ADD UNIQUE(company_id,operation,debt), ADD CHECK(credit<>debt AND amount>0);
CREATE UNIQUE INDEX active_session ON cash_session(company_id,register) WHERE closed IS NULL;
ALTER TABLE cash_session ADD CHECK(opening>=0 AND counted>=0 AND (closed IS NULL)=(counted IS NULL));
ALTER TABLE cheque ADD UNIQUE(company_id,bank,ref);
ALTER TABLE expense ADD CHECK(amount>0);
ALTER TABLE due_date ADD CHECK(amount>0);
ALTER TABLE supplier_advance ADD CHECK(amount>0);
ALTER TABLE customer_advance ADD CHECK(amount>0);
CREATE INDEX ON product_reference(company_id,code);
