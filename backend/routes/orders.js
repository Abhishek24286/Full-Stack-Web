const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getOrders,
  getOrderById,
  cancelOrder,
} = require('../controllers/orderController');

router.use(protect);

router.get('/', getOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
