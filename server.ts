import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { INITIAL_CATEGORIES, INITIAL_MENU_ITEMS } from './src/data/initialMenu';
import { Category, MenuItem, Order, CustomerUser, BannerSettings, DEFAULT_BANNER_SETTINGS, BankAccountSettings, DEFAULT_BANK_SETTINGS } from './src/types';

interface StoreData {
  categories: Category[];
  menuItems: MenuItem[];
  orders: Order[];
  users: { [phone: string]: { phone: string; name: string; pin: string; createdAt: string } };
  bannerSettings?: BannerSettings;
  bankSettings?: BankAccountSettings;
}

const DATA_FILE = path.join(process.cwd(), 'data_store.json');

function loadStore(): StoreData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (!data.bannerSettings) {
        data.bannerSettings = DEFAULT_BANNER_SETTINGS;
      }
      if (!data.bankSettings) {
        data.bankSettings = DEFAULT_BANK_SETTINGS;
      }
      return data;
    }
  } catch (err) {
    console.error('Error loading data_store.json:', err);
  }
  const initialStore: StoreData = {
    categories: INITIAL_CATEGORIES,
    menuItems: INITIAL_MENU_ITEMS,
    orders: [],
    users: {},
    bannerSettings: DEFAULT_BANNER_SETTINGS,
    bankSettings: DEFAULT_BANK_SETTINGS,
  };
  saveStore(initialStore);
  return initialStore;
}

function saveStore(store: StoreData) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving data_store.json:', err);
  }
}

let store = loadStore();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Admin Auth Endpoint
  app.post('/api/auth/admin-login', (req, res) => {
    const { username, password } = req.body || {};
    if (username === 'Gangnam01' && password === '3232') {
      res.json({ success: true, token: 'admin-gangnam-secret-token' });
    } else {
      res.status(401).json({ success: false, error: 'Нэвтрэх нэр эсвэл нууц үг буруу байна.' });
    }
  });

  // Customer Auth Endpoint (Phone + 4-digit PIN)
  app.post('/api/auth/customer-login', (req, res) => {
    const { phone, pin, name } = req.body || {};
    if (!phone || phone.length < 8) {
      res.status(400).json({ success: false, error: 'Утасны дугаар доод тал нь 8 оронтой байна.' });
      return;
    }
    if (!pin || pin.length !== 4) {
      res.status(400).json({ success: false, error: 'Нууц PIN код 4 оронтой байна.' });
      return;
    }

    const cleanPhone = phone.trim();
    if (store.users[cleanPhone]) {
      // Login check
      if (store.users[cleanPhone].pin === pin) {
        res.json({
          success: true,
          user: {
            phone: store.users[cleanPhone].phone,
            name: store.users[cleanPhone].name,
            createdAt: store.users[cleanPhone].createdAt,
          },
        });
      } else {
        res.status(401).json({ success: false, error: 'Утас эсвэл 4 оронтой PIN код буруу байна.' });
      }
    } else {
      // Register user automatically
      const userName = name && name.trim() ? name.trim() : `Хэрэглэгч (${cleanPhone.slice(-4)})`;
      const newUser = {
        phone: cleanPhone,
        name: userName,
        pin,
        createdAt: new Date().toISOString(),
      };
      store.users[cleanPhone] = newUser;
      saveStore(store);
      res.json({
        success: true,
        isNew: true,
        user: {
          phone: newUser.phone,
          name: newUser.name,
          createdAt: newUser.createdAt,
        },
      });
    }
  });

  // Categories API
  app.get('/api/categories', (req, res) => {
    res.json(store.categories);
  });

  app.post('/api/categories', (req, res) => {
    const { name, nameKr, slug } = req.body || {};
    if (!name || !slug) {
      res.status(400).json({ error: 'Нэр болон slug заавал шаардлагатай.' });
      return;
    }
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name,
      nameKr: nameKr || '',
      slug,
      order: store.categories.length + 1,
    };
    store.categories.push(newCategory);
    saveStore(store);
    res.json(newCategory);
  });

  app.put('/api/categories/:id', (req, res) => {
    const { id } = req.params;
    const idx = store.categories.findIndex((c) => c.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Ангилал олдсонгүй.' });
      return;
    }
    store.categories[idx] = { ...store.categories[idx], ...req.body };
    saveStore(store);
    res.json(store.categories[idx]);
  });

  app.delete('/api/categories/:id', (req, res) => {
    const { id } = req.params;
    store.categories = store.categories.filter((c) => c.id !== id);
    saveStore(store);
    res.json({ success: true });
  });

  // Banner Settings API
  app.get('/api/banner-settings', (req, res) => {
    res.json(store.bannerSettings || DEFAULT_BANNER_SETTINGS);
  });

  app.put('/api/banner-settings', (req, res) => {
    store.bannerSettings = { ...(store.bannerSettings || DEFAULT_BANNER_SETTINGS), ...req.body };
    saveStore(store);
    res.json(store.bannerSettings);
  });

  // Bank Settings API
  app.get('/api/bank-settings', (req, res) => {
    res.json(store.bankSettings || DEFAULT_BANK_SETTINGS);
  });

  app.put('/api/bank-settings', (req, res) => {
    store.bankSettings = { ...(store.bankSettings || DEFAULT_BANK_SETTINGS), ...req.body };
    saveStore(store);
    res.json(store.bankSettings);
  });

  // Menu API
  app.get('/api/menu', (req, res) => {
    res.json(store.menuItems);
  });

  app.post('/api/menu', (req, res) => {
    const itemData = req.body || {};
    if (!itemData.name || !itemData.price || !itemData.categorySlug) {
      res.status(400).json({ error: 'Хоолны нэр, үнэ болон ангилал заавал байх ёстой.' });
      return;
    }
    const newItem: MenuItem = {
      id: `item-${Date.now()}`,
      itemNumber: itemData.itemNumber || store.menuItems.length + 1,
      name: itemData.name,
      nameKr: itemData.nameKr || '',
      nameEn: itemData.nameEn || '',
      description: itemData.description || '',
      price: Number(itemData.price),
      portions: itemData.portions || [],
      categorySlug: itemData.categorySlug,
      image: itemData.image || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
      isPopular: !!itemData.isPopular,
      isSpicy: !!itemData.isSpicy,
      isAvailable: itemData.isAvailable !== false,
    };
    store.menuItems.push(newItem);
    saveStore(store);
    res.json(newItem);
  });

  app.put('/api/menu/:id', (req, res) => {
    const { id } = req.params;
    const idx = store.menuItems.findIndex((m) => m.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Цэсийн хоол олдсонгүй.' });
      return;
    }
    store.menuItems[idx] = { ...store.menuItems[idx], ...req.body };
    saveStore(store);
    res.json(store.menuItems[idx]);
  });

  app.delete('/api/menu/:id', (req, res) => {
    const { id } = req.params;
    store.menuItems = store.menuItems.filter((m) => m.id !== id);
    saveStore(store);
    res.json({ success: true });
  });

  // Orders API
  app.get('/api/orders', (req, res) => {
    const phone = req.query.phone as string;
    if (phone) {
      const userOrders = store.orders.filter((o) => o.customerPhone === phone);
      res.json(userOrders);
    } else {
      res.json(store.orders);
    }
  });

  app.post('/api/orders', (req, res) => {
    const orderBody = req.body || {};
    if (!orderBody.customerPhone || !orderBody.customerName || !orderBody.items || !orderBody.items.length) {
      res.status(400).json({ error: 'Утасны дугаар, нэр болон захиалгын хоол заавал шаардлагатай.' });
      return;
    }

    const orderNum = `GNG-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      orderType: orderBody.orderType || 'table_reservation',
      customerPhone: orderBody.customerPhone,
      customerName: orderBody.customerName,
      tableDetails: orderBody.tableDetails,
      deliveryDetails: orderBody.deliveryDetails,
      items: orderBody.items,
      totalAmount: orderBody.totalAmount,
      paymentMethod: orderBody.paymentMethod,
      paymentStatus: orderBody.paymentStatus || (orderBody.paymentMethod === 'pay_after_service' ? 'unpaid' : 'paid'),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    store.orders.unshift(newOrder);
    saveStore(store);
    res.json(newOrder);
  });

  app.put('/api/orders/:id', (req, res) => {
    const { id } = req.params;
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Захиалга олдсонгүй.' });
      return;
    }
    store.orders[idx] = { ...store.orders[idx], ...req.body };
    saveStore(store);
    res.json(store.orders[idx]);
  });

  // Reset to initial menu API (Admin utility feature)
  app.post('/api/admin/reset-menu', (req, res) => {
    store.categories = INITIAL_CATEGORIES;
    store.menuItems = INITIAL_MENU_ITEMS;
    saveStore(store);
    res.json({ success: true, categories: store.categories, menuItems: store.menuItems });
  });

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gangnam Restaurant Server running on http://localhost:${PORT}`);
  });
}

startServer();
