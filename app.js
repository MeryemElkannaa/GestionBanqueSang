require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

const donneursRoutes = require('./routes/donneurs.routes');
const pocheRoutes = require('./routes/poche.routes.js');
const suiviRoutes = require('./routes/suivi.routes');
const stockRoutes = require('./routes/stock.routes');
const transportRoutes = require('./routes/transport.routes');
const commandeRoutes = require('./routes/commande.routes');
const authRoutes = require('./routes/auth.routes');

// Utilisation des routes
app.use('/donneurs', donneursRoutes);
app.use('/poches', pocheRoutes);
app.use('/suivi', suiviRoutes);
app.use('/stock', stockRoutes);
app.use('/transports', transportRoutes);
app.use('/commandes', commandeRoutes);
app.use('/auth', authRoutes);
app.use(cors({
    origin: ["http://localhost:5500", "http://127.0.0.1:5500"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET","POST","PUT","DELETE","OPTIONS"]
}));

app.listen(3000, () => console.log('Serveur lancé sur http://localhost:3000'));
app.use(express.static('frontend'));
