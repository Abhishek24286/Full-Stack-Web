const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  calculateCheckout,
  placeOrder,
  initiatePayment,
} = require('../controllers/checkoutController');

router.use(protect);

router.post('/calculate', calculateCheckout);
router.post('/place-order', placeOrder);
router.post('/initiate-payment', initiatePayment);

module.exports = router;
