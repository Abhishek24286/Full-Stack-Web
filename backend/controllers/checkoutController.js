const Cart = require('../models/Cart');
const Order = require('../models/Order');

// Shipping logic — mirrors payment-info.js frontend logic exactly
const calculateShipping = (totalRupees) => {
  if (totalRupees >= 1000) return 0;
  if (totalRupees > 500) return 30;
  if (totalRupees > 300) return 40;
  if (totalRupees > 100) return 45;
  if (totalRupees > 0) return 35;
  return 0;
};

// POST /api/checkout/calculate — compute totals (preview, no order yet)
const calculateCheckout = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty.' });
    }

    const subtotalCents = cart.items.reduce(
      (sum, item) => sum + item.priceCents * item.quantity,
      0
    );
    const subtotalRupees = subtotalCents / 100;
    const shippingRupees = calculateShipping(subtotalRupees);
    const shippingCents = shippingRupees * 100;
    const beforeTaxCents = subtotalCents + shippingCents;
    const taxCents = Math.round(beforeTaxCents * 0.1);
    const totalCents = beforeTaxCents + taxCents;

    res.json({
      success: true,
      pricing: {
        subtotalCents,
        shippingCents,
        beforeTaxCents,
        taxCents,
        totalCents,
        // Human-readable rupee values
        subtotal: (subtotalCents / 100).toFixed(2),
        shipping: shippingRupees.toFixed(2),
        beforeTax: (beforeTaxCents / 100).toFixed(2),
        tax: (taxCents / 100).toFixed(2),
        total: (totalCents / 100).toFixed(2),
      },
      itemCount: cart.items.length,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/checkout/place-order — create order from cart
const placeOrder = async (req, res, next) => {
  try {
    const { paymentMethod = 'cod', shippingAddress, paymentId } = req.body;

    const cart = await Cart.findOne({ userId: req.user._id });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty.' });
    }

    // Calculate pricing server-side (never trust client)
    const subtotalCents = cart.items.reduce(
      (sum, item) => sum + item.priceCents * item.quantity,
      0
    );
    const subtotalRupees = subtotalCents / 100;
    const shippingCents = calculateShipping(subtotalRupees) * 100;
    const beforeTaxCents = subtotalCents + shippingCents;
    const taxCents = Math.round(beforeTaxCents * 0.1);
    const totalCents = beforeTaxCents + taxCents;

    // Create order
    const order = await Order.create({
      userId: req.user._id,
      items: cart.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        image: item.image,
        priceCents: item.priceCents,
        quantity: item.quantity,
      })),
      subtotalCents,
      shippingCents,
      taxCents,
      totalCents,
      paymentMethod,
      paymentId: paymentId || null,
      paymentStatus: paymentId ? 'paid' : 'pending',
      status: 'processing',
      shippingAddress: shippingAddress || null,
    });

    // Clear cart after successful order
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalCents: order.totalCents,
        total: (order.totalCents / 100).toFixed(2),
        orderDate: order.orderDate,
        deliveryDate: order.deliveryDate,
        itemCount: order.items.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/checkout/initiate-payment — Razorpay/Stripe ready hook
// Replace this stub when you integrate a payment gateway
const initiatePayment = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your cart is empty.' });
    }

    const subtotalCents = cart.items.reduce(
      (sum, item) => sum + item.priceCents * item.quantity,
      0
    );
    const subtotalRupees = subtotalCents / 100;
    const shippingCents = calculateShipping(subtotalRupees) * 100;
    const taxCents = Math.round((subtotalCents + shippingCents) * 0.1);
    const totalCents = subtotalCents + shippingCents + taxCents;

    // --------------------------------------------------
    // TODO: Razorpay integration example:
    //
    // const Razorpay = require('razorpay');
    // const razorpay = new Razorpay({
    //   key_id: process.env.RAZORPAY_KEY_ID,
    //   key_secret: process.env.RAZORPAY_KEY_SECRET,
    // });
    // const razorpayOrder = await razorpay.orders.create({
    //   amount: totalCents,       // amount in paise (already in cents = paise here)
    //   currency: 'INR',
    //   receipt: `receipt_${Date.now()}`,
    // });
    // return res.json({ success: true, razorpayOrder, key: process.env.RAZORPAY_KEY_ID });
    // --------------------------------------------------

    // Stripe example:
    // const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    // const paymentIntent = await stripe.paymentIntents.create({
    //   amount: totalCents,
    //   currency: 'inr',
    // });
    // return res.json({ success: true, clientSecret: paymentIntent.client_secret });

    // Stub response until payment gateway is configured
    res.json({
      success: true,
      message: 'Payment gateway not yet configured. Use COD.',
      totalCents,
      total: (totalCents / 100).toFixed(2),
      availableMethods: ['cod'],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { calculateCheckout, placeOrder, initiatePayment };
