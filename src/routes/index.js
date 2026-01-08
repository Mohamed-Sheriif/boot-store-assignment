const express = require('express');
const inventoryRoutes = require('./inventory');
const storeRoutes = require('./store');

const router = express.Router();

router.use('/inventory', inventoryRoutes);
router.use('/store', storeRoutes);

module.exports = router;

