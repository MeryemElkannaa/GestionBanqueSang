const express = require('express');
const router = express.Router();
const suiviController = require('../controllers/suivi.controller');
const { verifyToken, authorizeRole } = require('../middlewares/auth.middleware');

router.get(
    '/:id_donneur',
    verifyToken,
    authorizeRole([2, 1]),
    suiviController.getSuiviByDonneur
);

router.get(
    '/:id_donneur/:id_medecin', 
    verifyToken,
    authorizeRole([2, 1]),
    suiviController.getSuiviById
);

router.get(
    '/',
    verifyToken,
    authorizeRole([2, 1]),
    suiviController.getAllSuivi
);

router.post(
    '/',
    verifyToken,
    authorizeRole([1]),
    suiviController.addSuivi
);
module.exports = router;