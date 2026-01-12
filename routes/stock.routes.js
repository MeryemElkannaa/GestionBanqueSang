const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stock.controller');
const { verifyToken, authorizeRole } = require('../middlewares/auth.middleware');


router.get(
    '/',
    verifyToken,
    authorizeRole([1, 5]),
    stockController.getStock
);


module.exports = router;
