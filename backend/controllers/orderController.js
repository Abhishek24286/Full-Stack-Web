const Order = require('../models/Order');

// GET /api/orders — get all orders for the logged-in user
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders: orders.map((order) => ({
        id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        items: order.items,
        subtotal: (order.subtotalCents / 100).toFixed(2),
        shipping: (order.shippingCents / 100).toFixed(2),
        tax: (order.taxCents / 100).toFixed(2),
        total: (order.totalCents / 100).toFixed(2),
        orderDate: order.orderDate,
        shippingDate: order.shippingDate,
        deliveryDate: order.deliveryDate,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id — get single order details
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user._id, // Ensure user owns this order
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    res.json({
      success: true,
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        items: order.items,
        subtotalCents: order.subtotalCents,
        shippingCents: order.shippingCents,
        taxCents: order.taxCents,
        totalCents: order.totalCents,
        subtotal: (order.subtotalCents / 100).toFixed(2),
        shipping: (order.shippingCents / 100).toFixed(2),
        tax: (order.taxCents / 100).toFixed(2),
        total: (order.totalCents / 100).toFixed(2),
        orderDate: order.orderDate,
        shippingDate: order.shippingDate,
        deliveryDate: order.deliveryDate,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/orders/:id/cancel — cancel an order (only if pending/processing)
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const cancellableStatuses = ['pending', 'processing'];
    if (!cancellableStatuses.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled. Current status: ${order.status}`,
      });
    }

    order.status = 'cancelled';
    // If paid, mark for refund
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
    }
    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully.',
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getOrders, getOrderById, cancelOrder };
