// The coffee shop's database for the SQL lessons. Everyone and everything in it is made up.
// It starts fresh each time the learner presses Run, so nothing they type can break it.
export const SHOP = `
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, city TEXT, joined TEXT);
INSERT INTO customers VALUES
  (1,'Sam','555-0118','Riverside','2026-01-12'), (2,'Priya','555-0177','Hilltop','2026-01-20'),
  (3,'Mei','555-0163','Riverside','2026-02-02'), (4,'Leo','555-0127','Old Town','2026-02-15'),
  (5,'Aisha','555-0185','Hilltop','2026-03-01'), (6,'Jun',NULL,'Riverside','2026-03-09'),
  (7,'Priya','555-0190','Old Town','2026-03-20'), (8,'Omar',NULL,'Hilltop','2026-04-02');

CREATE TABLE drinks (id INTEGER PRIMARY KEY, name TEXT NOT NULL, kind TEXT, price REAL);
INSERT INTO drinks VALUES
  (1,'Espresso','coffee',3), (2,'Latte','coffee',4), (3,'Green tea','tea',2.5), (4,'Mocha','coffee',4.5),
  (5,'Cappuccino','coffee',4), (6,'Chai','tea',3.5), (7,'Lemonade','cold',3), (8,'Iced latte','cold',4.5);

CREATE TABLE staff (id INTEGER PRIMARY KEY, name TEXT NOT NULL, manager_id INTEGER REFERENCES staff(id));
INSERT INTO staff VALUES (1,'Bean',NULL), (2,'Tara',1), (3,'Dev',1), (4,'Noor',2);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id),
  staff_id INTEGER REFERENCES staff(id),
  ordered_on TEXT NOT NULL
);
INSERT INTO orders VALUES
  (101,1,2,'2026-04-01'), (102,2,2,'2026-04-01'), (103,3,3,'2026-04-02'), (104,2,2,'2026-04-03'),
  (105,4,3,'2026-04-03'), (106,6,4,'2026-04-05'), (107,1,2,'2026-04-06'), (108,3,3,'2026-04-08'),
  (109,NULL,4,'2026-04-08'), (110,2,2,'2026-05-02'), (111,7,3,'2026-05-03'), (112,1,4,'2026-05-04'),
  (113,3,2,'2026-05-10'), (114,NULL,3,'2026-05-11'), (115,2,4,'2026-05-12');

CREATE TABLE order_items (
  order_id INTEGER REFERENCES orders(id),
  drink_id INTEGER REFERENCES drinks(id),
  quantity INTEGER NOT NULL,
  price_paid REAL NOT NULL,
  PRIMARY KEY (order_id, drink_id)
);
INSERT INTO order_items VALUES
  (101,1,1,3), (102,2,2,4), (102,3,1,2.5), (103,3,1,2.5), (104,4,1,4.5), (104,2,1,4), (105,2,1,4),
  (106,5,2,4), (106,1,1,3), (107,4,1,4.5), (108,3,2,2.5), (108,6,1,3.5), (109,8,1,4.5), (110,2,1,4),
  (110,4,2,4.5), (111,6,2,3.5), (112,1,2,3), (112,2,1,4), (113,3,1,2.5), (113,8,1,4.5), (114,5,1,4), (115,2,3,4);

CREATE TABLE newsletter (id INTEGER PRIMARY KEY, email TEXT NOT NULL, signed_up TEXT);
INSERT INTO newsletter VALUES
  (1,' Sam@Example.com ','2026-03-02'), (2,'priya@example.com','2026-03-05'), (3,'sam@example.com','2026-03-09'),
  (4,'MEI@example.com','2026-03-11'), (5,'mei@example.com ','2026-04-01'), (6,'leo@example.com','2026-04-04');

CREATE TABLE web_orders (id INTEGER PRIMARY KEY, details TEXT NOT NULL);
INSERT INTO web_orders VALUES
  (1,'{"name":"Ana","drink":"Latte","size":"large","extras":["oat milk","vanilla"]}'),
  (2,'{"name":"Ben","drink":"Chai","size":"small","extras":[]}'),
  (3,'{"name":"Chloe","drink":"Mocha","size":"large","extras":["cream"]}');
`;

/** Shown beside the editor, so nobody has to remember column names. */
export const TABLES: Record<string, string[]> = {
  customers: ["id", "name", "phone", "city", "joined"],
  drinks: ["id", "name", "kind", "price"],
  orders: ["id", "customer_id", "staff_id", "ordered_on"],
  order_items: ["order_id", "drink_id", "quantity", "price_paid"],
  staff: ["id", "name", "manager_id"],
  newsletter: ["id", "email", "signed_up"],
  web_orders: ["id", "details"],
};
