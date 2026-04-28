import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('inventory.db');

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT
  );

  CREATE TABLE IF NOT EXISTS vendors (
    id TEXT PRIMARY KEY,
    name TEXT,
    contactName TEXT,
    phone TEXT,
    email TEXT,
    address TEXT
  );

  CREATE TABLE IF NOT EXISTS parts (
    id TEXT PRIMARY KEY,
    name TEXT,
    sku TEXT UNIQUE,
    category TEXT,
    price REAL,
    cost REAL,
    stock INTEGER,
    rackNo TEXT,
    vendorId TEXT,
    avgWeeklySales REAL DEFAULT 0,
    procurementDays INTEGER DEFAULT 7,
    description TEXT DEFAULT 'No description available.',
    descriptionKh TEXT DEFAULT 'មិនទាន់មានការពន្យល់ជាភាសាខ្មែរនៅឡើយទេ។',
    compatibleModels TEXT DEFAULT '[]',
    createdAt INTEGER,
    FOREIGN KEY(vendorId) REFERENCES vendors(id)
  );

  CREATE TABLE IF NOT EXISTS sales (
    id TEXT PRIMARY KEY,
    partId TEXT,
    quantity INTEGER,
    totalAmount REAL,
    timestamp INTEGER,
    clerkId TEXT,
    FOREIGN KEY(partId) REFERENCES parts(id)
  );

  CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    totalAmount REAL,
    itemCount INTEGER,
    clerkId TEXT,
    timestamp INTEGER
  );

  CREATE TABLE IF NOT EXISTS invoice_items (
    id TEXT PRIMARY KEY,
    invoiceId TEXT,
    partId TEXT,
    partName TEXT,
    quantity INTEGER,
    unitPrice REAL,
    FOREIGN KEY(invoiceId) REFERENCES invoices(id),
    FOREIGN KEY(partId) REFERENCES parts(id)
  );

  CREATE TABLE IF NOT EXISTS procurement_requests (
    id TEXT PRIMARY KEY,
    customerName TEXT,
    partName TEXT,
    description TEXT,
    imageUrl TEXT,
    estimatedDays INTEGER,
    source TEXT CHECK(source IN ('local', 'international')),
    status TEXT DEFAULT 'pending',
    requestedAt INTEGER
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS units (
    id TEXT PRIMARY KEY,
    name TEXT
  );
`);

// Simple Seeding
db.exec('DELETE FROM sales');
db.exec('DELETE FROM invoice_items');
db.exec('DELETE FROM invoices');
const pCount = db.prepare('SELECT count(*) as count FROM parts').get() as any;
if (pCount.count === 0) {
  console.log('Seeding initial data...');
  const vId = 'v1';
  db.prepare('INSERT INTO vendors (id, name, contactName) VALUES (?, ?, ?)').run(vId, 'J-Moto Parts', 'James Tanaka');
  
  const seedParts = [
    ['p1', 'Premium Brake Pads', 'BP-TY-01', 'Brakes', 3.25, 1.5, 50, 'R-12', vId, 10, 3, 'Semi-metallic brake pads.', 'ស្បែកហ្វ្រាំងប្រភេទ Semi-metallic គុណភាពខ្ពស់។', JSON.stringify(['Honda Dream', 'Honda C125'])],
    ['p2', 'Engine Oil 10W-40', 'OL-SN-53', 'Engine', 4.5, 2.0, 100, 'A-04', vId, 45, 7, 'Synthetic engine oil.', 'ប្រេងម៉ាស៊ីនសំយោគគុណភាពខ្ពស់។', JSON.stringify(['Universal'])],
    ['p3', 'Iridium Spark Plug', 'SP-NG-07', 'Electrical', 3.25, 1.2, 200, 'B-09', vId, 25, 5, 'Fine-wire spark plug.', 'ប៊ូស៊ី Iridium សម្រាប់បញ្ឆេះខ្លាំង។', JSON.stringify(['Honda', 'Yamaha'])],
    ['p4', 'Washable Air Filter', 'AF-NS-22', 'Engine', 3.25, 1.5, 40, 'A-11', vId, 15, 7, 'Reusable air filter.', 'តម្រងខ្យល់ដែលអាចលាងទឹកបាន។', JSON.stringify(['Universal'])],
    ['p5', 'Fuel Hose (1m)', 'FH-RU-01', 'Engine', 3.25, 1.0, 30, 'E-03', vId, 8, 3, 'Durable rubber fuel hose.', 'ទុយោសាំងកៅស៊ូស្វិតល្អ។', JSON.stringify(['Universal'])],
    ['p6', 'Clutch Cable', 'CC-HO-01', 'Chassis', 3.25, 1.5, 25, 'C-01', vId, 5, 5, 'Flexible clutch cable.', 'ខ្សែអំប្រ៊ីយ៉ាដែលស្វិតនិងទន់។', JSON.stringify(['Honda Dream'])],
    ['p7', 'Throttle Cable', 'TC-HO-01', 'Chassis', 3.25, 1.5, 25, 'C-02', vId, 5, 5, 'Smooth throttle response.', 'ខ្សែហ្គែរដែលទាញទៅរលូនល្អ។', JSON.stringify(['Honda Dream'])],
    ['p8', 'Front Brake Cable', 'FB-HO-01', 'Brakes', 3.25, 1.5, 25, 'R-01', vId, 5, 5, 'Reinforced brake cable.', 'ខ្សែហ្វ្រាំងមុខគុណភាពខ្ពស់។', JSON.stringify(['Honda Dream'])],
    ['p9', 'Mirror Bolt Set', 'MB-UN-01', 'Accessories', 3.25, 0.5, 100, 'A-01', vId, 20, 2, 'Stainless steel bolts.', 'ឈុតខ្ចៅកញ្ចក់អ៊ីណុក។', JSON.stringify(['Universal'])],
    ['p10', 'Bulb T10 LED', 'LB-T10-01', 'Electrical', 3.25, 0.8, 500, 'E-01', vId, 50, 4, 'Bright auxiliary bulb.', 'អំពូល LED ប្រភេទ T10 ភ្លឺខ្លាំង។', JSON.stringify(['Universal'])],
    ['p11', 'Chain Lube Mini', 'CL-MI-01', 'Maintenance', 3.25, 1.2, 60, 'M-01', vId, 15, 3, 'Portable chain lubricant.', 'ប្រេងបាញ់ច្រវាក់ខ្នាតតូច។', JSON.stringify(['Universal'])],
    ['p12', 'Hand Grip Soft', 'HG-SF-01', 'Accessories', 3.25, 1.0, 40, 'A-02', vId, 10, 5, 'Comfortable hand grips.', 'ស្រោមដៃកៅស៊ូទន់មិនឈឺដៃ។', JSON.stringify(['Universal'])],
    ['p13', 'Oil Filter Sport', 'OF-SP-01', 'Engine', 3.25, 1.5, 35, 'E-02', vId, 12, 7, 'High flow oil filter.', 'តម្រងប្រេងម៉ាស៊ីនស្ព័រ។', JSON.stringify(['Honda Winner'])],
    ['p14', 'Brake Fluid 200ml', 'BF-SM-01', 'Brakes', 3.25, 1.2, 50, 'R-02', vId, 10, 5, 'DOT4 brake fluid.', 'ប្រេងហ្វ្រាំងប្រភេទ DOT4។', JSON.stringify(['Universal'])],
    ['p15', 'Wheel Bearing Front', 'WB-FR-01', 'Chassis', 3.25, 1.0, 80, 'H-01', vId, 20, 10, 'Smooth rolling bearing.', 'ប៉ាដាងកង់មុខវិលរលូន។', JSON.stringify(['Honda Dream'])],
    ['p16', 'Wheel Bearing Rear', 'WB-RR-01', 'Chassis', 3.25, 1.0, 80, 'H-02', vId, 20, 10, 'Durable rear bearing.', 'ប៉ាដាងកង់ក្រោយធន់។', JSON.stringify(['Honda Dream'])],
    ['p17', 'Tail Light Bulb', 'LB-TL-01', 'Electrical', 3.25, 0.5, 150, 'E-03', vId, 30, 4, 'Standard tail bulb.', 'អំពូលស្តុបក្រោយស្តង់ដារ។', JSON.stringify(['Universal'])],
    ['p18', 'Key Switch Cap', 'KS-CP-01', 'Accessories', 3.25, 0.8, 40, 'A-05', vId, 5, 7, 'Protective key cap.', 'គម្របសោរបង្កើនសោភ័ណភាព។', JSON.stringify(['Universal'])],
    ['p19', 'Exhaust Gasket', 'EX-GA-01', 'Engine', 3.25, 0.4, 100, 'X-01', vId, 25, 3, 'Heat resistant gasket.', 'រ៉ងស៊ីម៉ាំងធន់នឹងកម្ដៅ។', JSON.stringify(['Universal'])],
    ['p20', 'Kickstarter Rubber', 'KR-HO-01', 'Accessories', 3.25, 0.6, 60, 'A-08', vId, 15, 5, 'Anti-slip rubber.', 'កៅស៊ូឈ្នាន់បញ្ឆេះមិនរអិល។', JSON.stringify(['Honda Dream'])],
    ['p21', 'License Plate Frame', 'LP-FR-01', 'Accessories', 3.25, 1.0, 30, 'A-10', vId, 10, 7, 'Stylish plate frame.', 'ស៊ុមផ្លាកលេខម៉ូតូស្អាត។', JSON.stringify(['Universal'])],
    ['p22', 'Valve Cap Set', 'VC-ST-01', 'Maintenance', 1.0, 0.2, 500, 'M-05', vId, 100, 2, 'Aluminum valve caps.', 'គម្របក្បាលខ្យល់អាលុយមីញ៉ូម។', JSON.stringify(['Universal'])],
    ['p23', 'Chain Guard Bolt', 'CB-UN-01', 'Chassis', 2.0, 0.5, 100, 'C-05', vId, 20, 3, 'Replacement bolt.', 'ខ្ចៅដណ្តប់ច្រវាក់។', JSON.stringify(['Universal'])],
    ['p24', 'Side Stand Spring', 'SS-SP-01', 'Chassis', 3.25, 1.0, 40, 'C-08', vId, 12, 5, 'Tension spring.', 'រឺស័រជើងទម្រចំហៀង។', JSON.stringify(['Universal'])],
    ['p25', 'Handlebar End Plug', 'HE-PL-01', 'Accessories', 3.25, 1.2, 30, 'A-12', vId, 8, 7, 'Decorative ends.', 'ឆ្នុកចុងដៃចង្កូត។', JSON.stringify(['Universal'])],
    ['p26', 'Fuel Filter Basic', 'FF-BS-01', 'Engine', 3.25, 1.5, 100, 'E-08', vId, 40, 4, 'Standard filtration.', 'តម្រងសាំងស្តង់ដារ។', JSON.stringify(['Universal'])],
    ['p27', 'Oil Plug Gasket', 'OP-GA-01', 'Maintenance', 3.25, 0.2, 200, 'M-08', vId, 60, 2, 'Copper washer.', 'រ៉ងខ្ចៅបន្ធូរប្រេងម៉ាស៊ីន។', JSON.stringify(['Universal'])],
    ['p28', 'Spark Plug Cleaner', 'SP-CL-01', 'Tools', 3.25, 1.5, 20, 'T-01', vId, 4, 10, 'Effective cleaner spray.', 'ស្ព្រៃយ៍លាងប៊ូស៊ី។', JSON.stringify(['Universal'])],
    ['p29', 'Microfiber Cloth', 'MC-CL-01', 'Maintenance', 3.25, 0.8, 150, 'M-12', vId, 40, 3, 'Professional cleaning.', 'ក្រណាត់ជូតម៉ូតូ Microfiber។', JSON.stringify(['Universal'])],
    ['p30', 'Disc Brake Bolt', 'DB-BT-01', 'Brakes', 3.25, 0.5, 100, 'R-05', vId, 25, 3, 'High strength bolt.', 'ខ្ចៅថាសហ្វ្រាំងមុខ។', JSON.stringify(['Universal'])],
    ['p31', 'Brake Spring Rear', 'BS-RR-01', 'Brakes', 3.25, 1.0, 45, 'R-08', vId, 15, 5, 'Rear brake return.', 'រឺស័រហ្វ្រាំងក្រោយ។', JSON.stringify(['Honda Dream'])],
    ['p32', 'Fuse Set 10A-30A', 'FS-ST-01', 'Electrical', 3.25, 1.0, 100, 'E-08', vId, 25, 4, 'Variety of fuses.', 'ឈុតហ្វុយស៊ីប ១០អា-៣០អា។', JSON.stringify(['Universal'])],
    ['p33', 'Cable Tie Set', 'CT-ST-01', 'Maintenance', 3.25, 0.5, 300, 'M-15', vId, 100, 2, 'Heavy duty ties.', 'ឈុតខ្សែរឹតប្លាស្ទិក។', JSON.stringify(['Universal'])],
    ['p34', 'Sticker Set (Logo)', 'ST-LG-01', 'Accessories', 3.25, 0.4, 50, 'A-20', vId, 10, 7, 'Reflective logos.', 'ស្ទីកឃ័រឡូហ្គោចំណាំងផ្លាត។', JSON.stringify(['Universal'])],
    ['p35', 'Touch Up Paint', 'TU-PT-01', 'Maintenance', 3.25, 1.5, 25, 'M-18', vId, 5, 10, 'Scratch repair.', 'ឈុតប៉ះថ្នាំឆ្នូតម៉ូតូ។', JSON.stringify(['Universal'])],
    ['p36', 'Rubber Bush Set', 'RB-ST-01', 'Chassis', 3.25, 1.2, 40, 'C-15', vId, 8, 7, 'Vibration dampening.', 'ឈុតកៅស៊ូប៊ូស៊ីញ។', JSON.stringify(['Universal'])],
    ['p37', 'Nut Set M6-M10', 'NS-ST-01', 'Maintenance', 3.25, 1.0, 80, 'M-22', vId, 20, 3, 'Zinc plated nuts.', 'ឈុតខ្ចៅ ម៦-ម១០។', JSON.stringify(['Universal'])],
    ['p38', 'Washers Variety', 'WS-VT-01', 'Maintenance', 3.25, 0.5, 150, 'M-25', vId, 30, 2, 'Flat and spring.', 'ឈុតរ៉ងគ្រប់ប្រភេទ។', JSON.stringify(['Universal'])],
    ['p39', 'Sandpaper P400', 'SP-400-01', 'Maintenance', 1.0, 0.2, 200, 'M-28', vId, 50, 2, 'Waterproof sandpaper.', 'ក្រដាសខាត់ទឹកលេខ ៤០០។', JSON.stringify(['Universal'])],
    ['p40', 'Helmet Bag Basic', 'HB-BS-01', 'Accessories', 3.25, 1.5, 30, 'A-25', vId, 6, 7, 'Soft carry bag.', 'ថង់ដាក់មួកសុវត្ថិភាព។', JSON.stringify(['Universal'])]
  ];

  const partStmt = db.prepare(`
    INSERT INTO parts (
      id, name, sku, category, price, cost, stock, rackNo, 
      vendorId, avgWeeklySales, procurementDays, description, 
      descriptionKh, compatibleModels, createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  seedParts.forEach(p => {
    partStmt.run(
      p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], 
      p[8], p[9], p[10], p[11], p[12], p[13], Date.now()
    );
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get('/api/dashboard-stats', (req, res) => {
    try {
      const now = Date.now();
      const monthAgo = now - (30 * 24 * 60 * 60 * 1000);
      const twoMonthsAgo = now - (60 * 24 * 60 * 60 * 1000);

      // Total Sales this month
      const monthSales = db.prepare('SELECT SUM(totalAmount) as total FROM invoices WHERE timestamp >= ?').get(monthAgo) as any;
      const lastMonthSales = db.prepare('SELECT SUM(totalAmount) as total FROM invoices WHERE timestamp >= ? AND timestamp < ?').get(twoMonthsAgo, monthAgo) as any;

      // Total Profit (Price - Cost)
      const profitData = db.prepare(`
        SELECT SUM((ii.unitPrice - p.cost) * ii.quantity) as totalProfit 
        FROM invoice_items ii
        JOIN parts p ON ii.partId = p.id
        JOIN invoices i ON ii.invoiceId = i.id
        WHERE i.timestamp >= ?
      `).get(monthAgo) as any;
      
      const lastMonthProfitData = db.prepare(`
        SELECT SUM((ii.unitPrice - p.cost) * ii.quantity) as totalProfit 
        FROM invoice_items ii
        JOIN parts p ON ii.partId = p.id
        JOIN invoices i ON ii.invoiceId = i.id
        WHERE i.timestamp >= ? AND i.timestamp < ?
      `).get(twoMonthsAgo, monthAgo) as any;

      // Inventory health
      const totalParts = db.prepare('SELECT COUNT(*) as count FROM parts').get() as any;
      const lowStockParts = db.prepare('SELECT COUNT(*) as count FROM parts WHERE stock < (avgWeeklySales * (procurementDays / 7.0))').get() as any;
      
      // Inventory Value
      const totalValue = db.prepare('SELECT SUM(stock * cost) as total FROM parts').get() as any;

      res.json({
        thisMonthSales: monthSales.total || 0,
        lastMonthSales: lastMonthSales.total || 0,
        thisMonthProfit: profitData.totalProfit || 0,
        lastMonthProfit: lastMonthProfitData.totalProfit || 0,
        inventoryHealth: totalParts.count > 0 ? ((totalParts.count - lowStockParts.count) / totalParts.count * 100).toFixed(1) : 100,
        lowStockCount: lowStockParts.count,
        inventoryValue: totalValue.total || 0,
        dailySalesVelocity: (monthSales.total || 0) / 30
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get('/api/parts', (req, res) => {
    const parts = db.prepare('SELECT * FROM parts').all();
    res.json(parts.map((p: any) => ({
      ...p,
      compatibleModels: JSON.parse(p.compatibleModels || '[]')
    })));
  });

  app.post('/api/parts', (req, res) => {
    try {
      const part = req.body;
      const stmt = db.prepare(`
        INSERT INTO parts (id, name, sku, category, price, cost, stock, rackNo, vendorId, avgWeeklySales, procurementDays, description, descriptionKh, compatibleModels, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(
        part.id, part.name, part.sku, part.category, part.price, part.cost, 
        part.stock, part.rackNo, part.vendorId, part.avgWeeklySales, 
        part.procurementDays, part.description, part.descriptionKh, JSON.stringify(part.compatibleModels), Date.now()
      );
      res.status(201).json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(400).json({ error: (err as Error).message });
    }
  });

  app.put('/api/parts/:id', (req, res) => {
    try {
      const part = req.body;
      const stmt = db.prepare(`
        UPDATE parts SET 
          name = ?, sku = ?, category = ?, price = ?, cost = ?, 
          stock = ?, rackNo = ?, avgWeeklySales = ?, procurementDays = ?, 
          description = ?, descriptionKh = ?, compatibleModels = ?
        WHERE id = ?
      `);
      stmt.run(
        part.name, part.sku, part.category, part.price, part.cost, 
        part.stock, part.rackNo, part.avgWeeklySales, 
        part.procurementDays, part.description, part.descriptionKh, JSON.stringify(part.compatibleModels),
        req.params.id
      );
      res.json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(400).json({ error: (err as Error).message });
    }
  });

  app.delete('/api/parts/:id', (req, res) => {
    db.prepare('DELETE FROM parts WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  app.post('/api/sales', (req, res) => {
    const { partId, quantity, totalAmount, clerkId } = req.body;
    const id = `sale_${Date.now()}`;
    
    const transaction = db.transaction(() => {
      // 1. Record Sale
      db.prepare('INSERT INTO sales (id, partId, quantity, totalAmount, timestamp, clerkId) VALUES (?, ?, ?, ?, ?, ?)')
        .run(id, partId, quantity, totalAmount, Date.now(), clerkId);
      
      // 2. Decrement Stock
      db.prepare('UPDATE parts SET stock = stock - ? WHERE id = ?')
        .run(quantity, partId);
    });

    try {
      transaction();
      res.json({ success: true, id });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/checkout', (req, res) => {
    const { items, clerkId } = req.body;
    const invoiceId = `INV-${Date.now()}`;
    const timestamp = Date.now();
    const totalAmount = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    const transaction = db.transaction(() => {
      // 1. Create Invoice
      db.prepare('INSERT INTO invoices (id, totalAmount, itemCount, clerkId, timestamp) VALUES (?, ?, ?, ?, ?)')
        .run(invoiceId, totalAmount, items.length, clerkId, timestamp);

      // 2. Add Invoice Items & Update Stock
      const itemStmt = db.prepare(`
        INSERT INTO invoice_items (id, invoiceId, partId, partName, quantity, unitPrice)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const stockStmt = db.prepare('UPDATE parts SET stock = stock - ? WHERE id = ?');
      const salesStmt = db.prepare('INSERT INTO sales (id, partId, quantity, totalAmount, timestamp, clerkId) VALUES (?, ?, ?, ?, ?, ?)');

      items.forEach((item: any, idx: number) => {
        const itemId = `${invoiceId}-item-${idx}`;

        // Get part name for history
        const part = db.prepare('SELECT name FROM parts WHERE id = ?').get(item.partId) as any;

        itemStmt.run(itemId, invoiceId, item.partId, part?.name || 'Unknown Part', item.quantity, item.price);
        stockStmt.run(item.quantity, item.partId);
        salesStmt.run(itemId, item.partId, item.quantity, item.price * item.quantity, timestamp, clerkId);
      });
    });

    try {
      transaction();
      res.json({ success: true, id: invoiceId });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get('/api/invoices', (req, res) => {
    const invoices = db.prepare('SELECT * FROM invoices ORDER BY timestamp DESC').all();
    res.json(invoices);
  });

  app.get('/api/invoices/:id', (req, res) => {
    const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(req.params.id) as any;
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    const items = db.prepare('SELECT * FROM invoice_items WHERE invoiceId = ?').all(req.params.id);
    res.json({ ...invoice, items });
  });

  app.get('/api/reorder-list', (req, res) => {
    // JIT logic: Stock < (Avg Weekly Sales * (Procurement Days / 7))
    const parts = db.prepare('SELECT * FROM parts').all();
    const reorderList = parts.filter((p: any) => {
      const threshold = Math.ceil(p.avgWeeklySales * (p.procurementDays / 7));
      return p.stock < threshold;
    });
    res.json(reorderList);
  });

  app.get('/api/procurement', (req, res) => {
    const list = db.prepare('SELECT * FROM procurement_requests ORDER BY requestedAt DESC').all();
    res.json(list);
  });

  app.post('/api/procurement', (req, res) => {
    const { customerName, partName, description, estimatedDays, source } = req.body;
    const id = `req_${Date.now()}`;
    db.prepare(`
      INSERT INTO procurement_requests (id, customerName, partName, description, estimatedDays, source, requestedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, customerName, partName, description, estimatedDays, source, Date.now());
    res.json({ success: true, id });
  });

  app.patch('/api/procurement/:id', (req, res) => {
    const { status } = req.body;
    db.prepare('UPDATE procurement_requests SET status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ success: true });
  });

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'dist/index.html')));
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MPSS+ Backend running at http://localhost:${PORT}`);
  });
}

startServer();
