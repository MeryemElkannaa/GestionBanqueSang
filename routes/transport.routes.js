const express = require('express');
const router = express.Router();
const transportController = require('../controllers/transport.controller');
const { verifyToken, authorizeRole } = require('../middlewares/auth.middleware');

router.get(
    '/',
    verifyToken,
    authorizeRole([1, 5]),
    transportController.getTransports
);

router.get(
    '/:code', 
    verifyToken,
    authorizeRole([1, 5]),
    transportController.getTransportsByCode
);

router.post(
    '/',
    verifyToken,
    authorizeRole([5]),
    transportController.addTransport
);

router.put(
    '/:code',
    verifyToken,
    authorizeRole([5]),
    transportController.updateTransport
);

module.exports = router;
