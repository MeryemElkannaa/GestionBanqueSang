const express = require('express');
const router = express.Router();
const pocheController = require('../controllers/poche.controller');
const { verifyToken, authorizeRole } = require('../middlewares/auth.middleware');

router.get(
    '/',
    verifyToken,
    authorizeRole([1, 4, 3]),
    pocheController.getAllPoches
);

router.get(
    '/:id', 
    verifyToken,
    authorizeRole([1, 4, 3]),
    pocheController.getPocheById
);

router.post(
    '/',
    verifyToken,
    authorizeRole([3]),
    pocheController.addPoche
);

router.put(
    '/:id', 
    verifyToken,
    authorizeRole([1]),
    pocheController.updatePoche
);

router.delete(
    '/:id', 
    verifyToken,
    authorizeRole([1]),
    pocheController.deletePoche
);


module.exports = router;
