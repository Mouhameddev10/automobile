const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration de multer pour l'upload d'images
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Servir les fichiers statiques depuis le frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Fichier de données JSON pour les voitures et paniers
const dataFile = path.join(__dirname, '../data/cars.json');
const cartsFile = path.join(__dirname, '../data/carts.json');

// Initialiser les données si le fichier n'existe pas
if (!fs.existsSync(dataFile)) {
  console.log('Initialisation du fichier cars.json');
  const initialCars = [
    {
      id: 1,
      name: "Mercedes-Benz G63 AMG",
      price: 85000000,
      description: "SUV de luxe allemand avec moteur V8 biturbo de 5.5L, 577 chevaux, intérieur en cuir Nappa.",
      image: "https://images.unsplash.com/photo-1617654112369-920fb567b0b6?w=800&q=80",
      category: "SUV"
    },
    {
      id: 2,
      name: "BMW M8 Competition",
      price: 92000000,
      description: "Berline sportive haute performance avec moteur V8 biturbo de 4.4L, 625 chevaux.",
      image: "https://images.unsplash.com/photo-1549924231-f129b911e442?w=800&q=80",
      category: "Sport"
    },
    {
      id: 3,
      name: "Audi RS7 Sportback",
      price: 78000000,
      description: "Sportback cinq portes avec design élégant et moteur V8 biturbo de 4.0L.",
      image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80",
      category: "Sport"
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
  
  if (!fs.existsSync(path.dirname(dataFile))) {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  }
  fs.writeFileSync(dataFile, JSON.stringify(initialCars, null, 2));
}

if (!fs.existsSync(cartsFile)) {
  console.log('Initialisation du fichier carts.json');
  if (!fs.existsSync(path.dirname(cartsFile))) {
    fs.mkdirSync(path.dirname(cartsFile), { recursive: true });
  }
  fs.writeFileSync(cartsFile, JSON.stringify([], null, 2));
}

// Middleware d'authentification (le client envoie "Bearer admin-token-secure")
const checkAuth = (req, res, next) => {
  const raw = req.headers.authorization || '';
  const token = raw.replace(/^Bearer\s+/i, '').trim();
  if (token === 'admin-token-secure') {
    next();
  } else {
    res.status(401).json({ error: 'Non autorisé' });
  }
};

// Routes API pour les voitures
app.get('/api/cars', (req, res) => {
  try {
    const cars = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    res.json(cars);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la lecture des voitures' });
  }
});

app.post('/api/cars', checkAuth, upload.single('image'), (req, res) => {
  try {
    const cars = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const newCar = {
      id: Date.now(),
      name: req.body.name,
      price: parseInt(req.body.price),
      category: req.body.category,
      description: req.body.description,
      image: req.body.image || `https://via.placeholder.com/800x600?text=${encodeURIComponent(req.body.name)}`
    };
    
    cars.push(newCar);
    fs.writeFileSync(dataFile, JSON.stringify(cars, null, 2));
    res.json(newCar);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'ajout de la voiture' });
  }
});

app.put('/api/cars/:id', checkAuth, upload.single('image'), (req, res) => {
  try {
    const cars = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const carIndex = cars.findIndex(car => Number(car.id) === parseInt(req.params.id, 10));
    
    if (carIndex === -1) {
      return res.status(404).json({ error: 'Voiture non trouvée' });
    }
    
    cars[carIndex] = {
      ...cars[carIndex],
      name: req.body.name || cars[carIndex].name,
      price: req.body.price ? parseInt(req.body.price) : cars[carIndex].price,
      category: req.body.category || cars[carIndex].category,
      description: req.body.description || cars[carIndex].description,
      image: req.body.image || cars[carIndex].image
    };
    
    fs.writeFileSync(dataFile, JSON.stringify(cars, null, 2));
    res.json(cars[carIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la voiture' });
  }
});

app.delete('/api/cars/:id', checkAuth, (req, res) => {
  try {
    const cars = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const carIndex = cars.findIndex(car => Number(car.id) === parseInt(req.params.id, 10));
    
    if (carIndex === -1) {
      return res.status(404).json({ error: 'Voiture non trouvée' });
    }
    
    const deletedCar = cars.splice(carIndex, 1)[0];
    fs.writeFileSync(dataFile, JSON.stringify(cars, null, 2));
    res.json(deletedCar);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression de la voiture' });
  }
});

// Routes API pour l'authentification
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    res.json({ success: true, token: 'admin-token-secure' });
  } else {
    res.status(401).json({ error: 'Identifiants incorrects' });
  }
});

// Routes API pour les paniers
app.get('/api/carts', checkAuth, (req, res) => {
  try {
    const carts = JSON.parse(fs.readFileSync(cartsFile, 'utf8'));
    res.json(carts);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la lecture des paniers' });
  }
});

app.post('/api/carts', (req, res) => {
  try {
    const carts = JSON.parse(fs.readFileSync(cartsFile, 'utf8'));
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const total = Number(req.body.total) || 0;
    const sessionId = req.body.sessionId || `web-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    const base = {
      customerName: req.body.customerName || 'Client site web',
      customerPhone: req.body.customerPhone || '',
      customerEmail: req.body.customerEmail || '',
      items,
      total,
      sessionId,
      updatedAt: new Date().toISOString()
    };

    const idx = carts.findIndex(c => c.sessionId === sessionId);
    if (idx !== -1) {
      carts[idx] = { ...carts[idx], ...base, id: carts[idx].id };
      fs.writeFileSync(cartsFile, JSON.stringify(carts, null, 2));
      return res.json(carts[idx]);
    }

    if (items.length === 0) {
      return res.status(400).json({ error: 'Panier vide (aucune session existante)' });
    }

    const newCart = {
      id: Date.now(),
      ...base,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    carts.push(newCart);
    fs.writeFileSync(cartsFile, JSON.stringify(carts, null, 2));
    res.json(newCart);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la sauvegarde du panier' });
  }
});

// Route pour l'admin
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../admin/simple.html'));
});

// Route par défaut pour le frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Exporter pour Vercel
module.exports = app;
