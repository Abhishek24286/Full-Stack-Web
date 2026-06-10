const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  priceCents: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    orderNumber: {
      type: String,
      unique: true,
      default: () =>
        'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
    },
    items: [orderItemSchema],

    // Pricing
    subtotalCents: { type: Number, required: true },
    shippingCents: { type: Number, required: true, default: 0 },
    taxCents: { type: Number, required: true },
    totalCents: { type: Number, required: true },

    // Dates
    orderDate: { type: Date, default: Date.now },
    shippingDate: { type: Date },
    deliveryDate: { type: Date },

    // Status
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },

    // Payment
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['cod', 'razorpay', 'stripe', 'upi'],
      default: 'cod',
    },
    paymentId: { type: String }, // For Razorpay/Stripe transaction IDs

    // Shipping address (optional, extendable)
    shippingAddress: {
      name: String,
      phone: String,
      addressLine1: String,
      addressLine2: String,
      city: String,
      state: String,
      pincode: String,
    },
  },
  { timestamps: true }
);

// Auto-set shipping and delivery dates on creation
orderSchema.pre('save', function (next) {
  if (this.isNew) {
    const orderDate = new Date(this.orderDate);
    this.shippingDate = new Date(orderDate.getTime() + 2 * 24 * 60 * 60 * 1000); // +2 days
    this.deliveryDate = new Date(orderDate.getTime() + 7 * 24 * 60 * 60 * 1000); // +7 days
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
