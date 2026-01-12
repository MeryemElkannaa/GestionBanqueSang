const express = require('express');
const router = express.Router();
const commandeController = require('../controllers/commande.controller');
const { verifyToken, authorizeRole } = require('../middlewares/auth.middleware');

router.get(
    '/',
    verifyToken,
    authorizeRole([1, 5]),
    commandeController.getCommandes
);

router.get(
    '/:id',
    verifyToken,
    authorizeRole([1, 5]) ,
    commandeController.getCommandeById
);

router.post(
    '/',
    verifyToken,
    authorizeRole([5]),
    commandeController.addCommande
);

router.delete(
    '/:id',
    verifyToken,
    authorizeRole([1]),
    commandeController.deleteCommande
);



module.exports = router;
