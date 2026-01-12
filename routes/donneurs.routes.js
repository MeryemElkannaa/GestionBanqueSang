const express = require('express');
const router = express.Router();
const donneursController = require('../controllers/donneurs.controller');
const { verifyToken, authorizeRole } = require('../middlewares/auth.middleware');

router.get(
    '/',
    verifyToken,
    authorizeRole([1]),
    donneursController.getAllDonneurs
);

router.get(
    '/:id', 
    verifyToken,
    authorizeRole([1]),
    donneursController.getDonneurById
);

router.post(
    '/',
    verifyToken,
    authorizeRole([1]),
    donneursController.addDonneur
);

router.put(
    '/:id', 
    verifyToken,
    authorizeRole([1]),
    donneursController.updateDonneur
);

router.delete(
    '/:id',
    verifyToken,
    authorizeRole([1]),
    donneursController.deleteDonneur
);

module.exports = router;
