const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

const imagesDir = path.join(__dirname, '../images');
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// Configuration de multer pour l'upload d'images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/images', express.static(path.join(__dirname, '../images')));

// Fichier de données JSON pour les paniers
const dataFile = path.join(__dirname, '../data/cars.json');
const cartsFile = path.join(__dirname, '../data/carts.json');

// Initialiser les données si le fichier n'existe pas
if (!fs.existsSync(dataFile)) {
  console.log('Initialisation du fichier cars.json dans data/');
  const initialCars = [
    {
      id: 1,
      name: "Mercedes-Benz G63 AMG",
      price: 85000000,
      description: "SUV de luxe allemand avec moteur V8 biturbo de 5.5L, 577 chevaux, intérieur en cuir Nappa, système audio Burmester.",
      image: "https://images.unsplash.com/photo-1617654112369-920fb567b0b6?w=800&q=80",
      category: "SUV"
    },
    {
      id: 2,
      name: "BMW M8 Competition",
      price: 92000000,
      description: "Berline sportive haute performance avec moteur V8 biturbo de 4.4L, 625 chevaux, transmission automatique 8 vitesses.",
      image: "https://images.unsplash.com/photo-1549924231-f129b911e442?w=800&q=80",
      category: "Sport"
    },
    {
      id: 3,
      name: "Audi RS7 Sportback",
      price: 78000000,
      description: "Gran Turismo luxueux avec moteur V8 biturbo de 4.0L, 590 chevaux, design sportif et élégant.",
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80",
      category: "GT"
    },
    {
      id: 4,
      name: "Porsche 911 Turbo S",
      price: 110000000,
      description: "Sportive iconique avec moteur flat-6 biturbo de 3.8L, 650 chevaux, accélération 0-100 km/h en 2.8 secondes.",
      image: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800&q=80",
      category: "Sport"
    },
    {
      id: 5,
      name: "McLaren 720S",
      price: 125000000,
      description: "Supercar britannique à moteur V8 biturbo de 4.0L, 720 ch, châssis Monocage II, aérodynamique active et accélération 0-100 km/h en 2,9 s.",
      image: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=80",
      category: "Sport"
    },
    {
      id: 6,
      name: "Mercedes-AMG SL 63",
      price: 98000000,
      description: "Roadster V8 biturbo AMG, 585 ch, toit rigide repliable, habitacle numérique MBUX et sonorité sport signature AMG.",
      image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&q=80",
      category: "Sport"
    },
    {
      id: 7,
      name: "Tesla Model S Plaid",
      price: 72000000,
      description: "Berline électrique tri-moteur, plus de 1000 ch cumulés, transmission intégrale, Autopilot et intérieur minimaliste premium.",
      image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&q=80",
      category: "Électrique"
    },
    {
      id: 8,
      name: "Aston Martin DB11",
      price: 118000000,
      description: "GT anglais au V8 biturbo AMG ou V12, design aluminium, habitacle cuir artisanal et sonorité distincte Aston Martin.",
      image: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&q=80",
      category: "GT"
    },
    {
      id: 9,
      name: "Range Rover Sport SVR",
      price: 92000000,
      description: "SUV haute performance V8 suralimenté, suspension pneumatique, modes terrain avancés et finitions HSE.",
      image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80",
      category: "SUV"
    },
    {
      id: 10,
      name: "Chevrolet Corvette Stingray",
      price: 68000000,
      description: "Sportive américaine mid-engine V8 6.2L, architecture monocoque, boîte robotisée à double embrayage et design agressif.",
      image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80",
      category: "Sport"
    },
    {
      id: 11,
      name: "Bentley Flying Spur",
      price: 135000000,
      description: "Berline de luxe W12 ou V8, quatre roues motrices, intérieur sur mesure Mulliner et confort de route exceptionnel.",
      image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
      category: "GT"
    },
    {
      id: 12,
      name: "Porsche Taycan Turbo S",
      price: 105000000,
      description: "Berline électrique sportive, 761 ch en overboost, charge rapide 800V, tenue de route Porsche et finition cuir partielle.",
      image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=80",
      category: "Électrique"
    }
  ];
  
  // Créer le répertoire data s'il n'existe pas
  const dataDir = path.join(__dirname, '../data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  fs.writeFileSync(dataFile, JSON.stringify(initialCars, null, 2));
  console.log('Fichier cars.json initialisé avec', initialCars.length, 'voitures');
}

// Initialiser le fichier des paniers s'il n'existe pas
if (!fs.existsSync(cartsFile)) {
  console.log('Initialisation du fichier carts.json dans data/');
  fs.writeFileSync(cartsFile, JSON.stringify([], null, 2));
  console.log('Fichier carts.json initialisé');
}

// Middleware d'authentification
const checkAuth = (req, res, next) => {
  const token = req.headers.authorization;
  if (token && token === 'Bearer admin-token-secure') {
    next();
  } else {
    res.status(401).json({ error: 'Non autorisé' });
  }
};

// Routes API
app.post('/api/login', (req, res) => {
  try {
    console.log('POST /api/login - Tentative de connexion');
    console.log('Body reçu:', req.body);
    
    const { username, password } = req.body;
    
    if (username === 'admin' && password === 'admin123') {
      console.log('Connexion réussie pour admin');
      res.json({
        success: true,
        token: 'admin-token-secure',
        message: 'Connexion réussie'
      });
    } else {
      console.log('Échec connexion - identifiants incorrects');
      res.status(401).json({
        success: false,
        error: 'Identifiants incorrects'
      });
    }
  } catch (error) {
    console.error('Erreur login:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur'
    });
  }
});

app.get('/api/cars', (req, res) => {
  try {
    const cars = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    res.json(cars);
  } catch (error) {
    console.error('Erreur lecture voitures:', error);
    res.status(500).json({ error: 'Erreur lors de la lecture des données' });
  }
});

app.post('/api/cars', checkAuth, (req, res) => {
  try {
    console.log('POST /api/cars - Ajout voiture');
    console.log('Headers:', req.headers);
    console.log('Body reçu:', req.body);
    
    if (!req.body || Object.keys(req.body).length === 0) {
      console.log('Erreur: Body vide ou invalide');
      return res.status(400).json({ error: 'Données invalides - body vide' });
    }
    
    const { name, price, category, description, image } = req.body;
    
    const priceNum = Number(price);
    if (!name || !category || !description || !Number.isFinite(priceNum)) {
      console.log('Erreur: Champs manquants', { name, price, category, description, image });
      return res.status(400).json({ error: 'Champs obligatoires manquants' });
    }
    
    const cars = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const newCar = {
      id: cars.length > 0 ? Math.max(...cars.map(c => c.id)) + 1 : 1,
      name: String(name),
      price: priceNum,
      category: String(category),
      description: String(description),
      image: String(image || 'https://via.placeholder.com/300x150/333/fff?text=Image')
    };
    
    console.log('Nouvelle voiture:', newCar);
    
    cars.push(newCar);
    fs.writeFileSync(dataFile, JSON.stringify(cars, null, 2));
    
    console.log('Voiture ajoutée avec succès');
    res.status(201).json(newCar);
  } catch (error) {
    console.error('Erreur ajout voiture:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout de la voiture: ' + error.message });
  }
});

app.put('/api/cars/:id', checkAuth, (req, res) => {
  try {
    console.log('PUT /api/cars/' + req.params.id + ' - Modification voiture');
    console.log('Headers:', req.headers);
    console.log('Données reçues:', req.body);
    
    if (!req.body || Object.keys(req.body).length === 0) {
      console.log('Erreur: Body vide ou invalide');
      return res.status(400).json({ error: 'Données invalides - body vide' });
    }
    
    const { name, price, category, description, image } = req.body;
    
    const priceNum = Number(price);
    if (!name || !category || !description || !Number.isFinite(priceNum)) {
      console.log('Erreur: Champs manquants', { name, price, category, description, image });
      return res.status(400).json({ error: 'Champs obligatoires manquants' });
    }
    
    const cars = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const index = cars.findIndex(car => Number(car.id) === parseInt(req.params.id, 10));
    
    if (index !== -1) {
      cars[index] = {
        id: parseInt(req.params.id),
        name: String(name),
        price: priceNum,
        category: String(category),
        description: String(description),
        image: String(image || cars[index].image)
      };
      
      fs.writeFileSync(dataFile, JSON.stringify(cars, null, 2));
      console.log('Voiture modifiée avec succès:', cars[index]);
      res.json(cars[index]);
    } else {
      console.log('Voiture non trouvée, ID:', req.params.id);
      res.status(404).json({ error: 'Voiture non trouvée' });
    }
  } catch (error) {
    console.error('Erreur modification voiture:', error);
    res.status(500).json({ error: 'Erreur lors de la modification de la voiture: ' + error.message });
  }
});

app.delete('/api/cars/:id', checkAuth, (req, res) => {
  try {
    const cars = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const index = cars.findIndex(car => Number(car.id) === parseInt(req.params.id, 10));
    if (index !== -1) {
      const deletedCar = cars.splice(index, 1)[0];
      fs.writeFileSync(dataFile, JSON.stringify(cars, null, 2));
      res.json(deletedCar);
    } else {
      res.status(404).json({ error: 'Voiture non trouvée' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression de la voiture' });
  }
});

const ordersFile = path.join(__dirname, 'orders.json');
if (!fs.existsSync(ordersFile)) {
  fs.writeFileSync(ordersFile, JSON.stringify([], null, 2));
}

app.get('/api/orders', (req, res) => {
  try {
    const orders = JSON.parse(fs.readFileSync(ordersFile, 'utf8'));
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la lecture des commandes' });
  }
});

app.post('/api/orders', (req, res) => {
  try {
    const orders = JSON.parse(fs.readFileSync(ordersFile, 'utf8'));
    const newOrder = {
      id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
      ...req.body
    };
    orders.push(newOrder);
    fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));
    res.json(newOrder);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement de la commande' });
  }
});

app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Aucun fichier uploadé' });
  }
  res.json({
    filename: req.file.filename,
    path: `/images/${req.file.filename}`
  });
});

const clientsFile = path.join(__dirname, '../data/clients.json');

function readClients() {
  if (!fs.existsSync(clientsFile)) {
    fs.writeFileSync(clientsFile, JSON.stringify([], null, 2));
  }
  return JSON.parse(fs.readFileSync(clientsFile, 'utf8'));
}

function writeClients(clients) {
  fs.writeFileSync(clientsFile, JSON.stringify(clients, null, 2));
}

function hashClientPassword(pw) {
  return crypto.createHash('sha256').update('luxe-auto|v1|' + pw).digest('hex');
}

function newClientToken() {
  return 'client-' + crypto.randomBytes(24).toString('hex');
}

app.post('/api/client/register', (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const password = req.body.password || '';
    if (!name || password.length < 6) {
      return res.status(400).json({ error: 'Nom requis et mot de passe d’au moins 6 caractères.' });
    }
    const clients = readClients();
    if (clients.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      return res.status(409).json({ error: 'Ce nom est déjà utilisé.' });
    }
    const token = newClientToken();
    const id = clients.length ? Math.max(...clients.map(c => c.id)) + 1 : 1;
    clients.push({
      id,
      name,
      passwordHash: hashClientPassword(password),
      googleSub: null,
      email: null,
      token,
      createdAt: new Date().toISOString()
    });
    writeClients(clients);
    res.json({ token, name, message: 'Compte créé' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Erreur inscription' });
  }
});

app.post('/api/client/login', (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const password = req.body.password || '';
    const clients = readClients();
    const user = clients.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (!user || !user.passwordHash || hashClientPassword(password) !== user.passwordHash) {
      return res.status(401).json({ error: 'Nom ou mot de passe incorrect.' });
    }
    const token = newClientToken();
    user.token = token;
    writeClients(clients);
    res.json({ token, name: user.name });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Erreur connexion' });
  }
});

app.post('/api/client/google', async (req, res) => {
  try {
    const credential = req.body.credential;
    if (!credential) {
      return res.status(400).json({ error: 'Identifiant Google manquant.' });
    }
    const tokenRes = await fetch(
      'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential)
    );
    if (!tokenRes.ok) {
      return res.status(401).json({ error: 'Connexion Google refusée (vérifiez la configuration).' });
    }
    const payload = await tokenRes.json();
    const googleSub = payload.sub;
    if (!googleSub) {
      return res.status(401).json({ error: 'Jeton Google invalide.' });
    }
    const email = payload.email || '';
    const displayName = (payload.name || email.split('@')[0] || 'Client').trim();
    const clients = readClients();
    let user = clients.find(c => c.googleSub === googleSub);
    const token = newClientToken();
    if (!user) {
      const id = clients.length ? Math.max(...clients.map(c => c.id)) + 1 : 1;
      user = {
        id,
        name: displayName,
        passwordHash: null,
        googleSub,
        email: email || null,
        token,
        createdAt: new Date().toISOString()
      };
      clients.push(user);
    } else {
      user.token = token;
      user.name = displayName;
      if (email) user.email = email;
    }
    writeClients(clients);
    res.json({ token, name: user.name });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Erreur Google' });
  }
});

app.get('/api/client/me', (req, res) => {
  try {
    const auth = req.headers.authorization?.replace('Bearer ', '');
    if (!auth || !auth.startsWith('client-')) {
      return res.status(401).json({ error: 'Non connecté' });
    }
    const clients = readClients();
    const user = clients.find(c => c.token === auth);
    if (!user) {
      return res.status(401).json({ error: 'Session invalide' });
    }
    res.json({ name: user.name, email: user.email || null });
  } catch (e) {
    res.status(500).json({ error: 'Erreur' });
  }
});

// Routes API pour les paniers
app.get('/api/carts', checkAuth, (req, res) => {
  try {
    const carts = JSON.parse(fs.readFileSync(cartsFile, 'utf8'));
    res.json(carts);
  } catch (error) {
    console.error('Erreur lecture paniers:', error);
    res.status(500).json({ error: 'Erreur lors de la lecture des paniers' });
  }
});

app.post('/api/carts', (req, res) => {
  try {
    console.log('POST /api/carts - Sauvegarde panier client');
    console.log('Body reçu:', req.body);

    const carts = JSON.parse(fs.readFileSync(cartsFile, 'utf8'));
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const total = Number(req.body.total) || 0;
    const sessionId = req.body.sessionId || `web-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    const base = {
      customerName: String(req.body.customerName || 'Client site web'),
      customerPhone: String(req.body.customerPhone || ''),
      customerEmail: String(req.body.customerEmail || ''),
      items,
      total,
      sessionId,
      updatedAt: new Date().toISOString()
    };

    const idx = carts.findIndex(c => c.sessionId === sessionId);

    if (idx !== -1) {
      carts[idx] = { ...carts[idx], ...base, id: carts[idx].id };
      fs.writeFileSync(cartsFile, JSON.stringify(carts, null, 2));
      return res.status(200).json(carts[idx]);
    }

    if (items.length === 0) {
      return res.status(400).json({ error: 'Items du panier invalides' });
    }

    const newCart = {
      id: carts.length > 0 ? Math.max(...carts.map(c => c.id)) + 1 : 1,
      ...base,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };

    carts.push(newCart);
    fs.writeFileSync(cartsFile, JSON.stringify(carts, null, 2));
    res.status(201).json(newCart);
  } catch (error) {
    console.error('Erreur création panier:', error);
    res.status(500).json({ error: 'Erreur lors de la création du panier: ' + error.message });
  }
});

app.put('/api/carts/:id', checkAuth, (req, res) => {
  try {
    const { status } = req.body;
    const carts = JSON.parse(fs.readFileSync(cartsFile, 'utf8'));
    const index = carts.findIndex(cart => cart.id === parseInt(req.params.id));
    
    if (index !== -1) {
      if (status) carts[index].status = status;
      carts[index].updatedAt = new Date().toISOString();
      
      fs.writeFileSync(cartsFile, JSON.stringify(carts, null, 2));
      res.json(carts[index]);
    } else {
      res.status(404).json({ error: 'Panier non trouvé' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du panier' });
  }
});

app.delete('/api/carts/:id', checkAuth, (req, res) => {
  try {
    const carts = JSON.parse(fs.readFileSync(cartsFile, 'utf8'));
    const index = carts.findIndex(cart => cart.id === parseInt(req.params.id));
    if (index !== -1) {
      const deletedCart = carts.splice(index, 1)[0];
      fs.writeFileSync(cartsFile, JSON.stringify(carts, null, 2));
      res.json(deletedCart);
    } else {
      res.status(404).json({ error: 'Panier non trouvé' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression du panier' });
  }
});

// Route pour l'admin
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../admin/simple.html'));
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin`);
  console.log(`Fichier de données: ${dataFile}`);
  console.log(`Fichier des paniers: ${cartsFile}`);
});
