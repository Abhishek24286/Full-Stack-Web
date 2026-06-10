const Cart = require('../models/Cart');

// GET /api/cart — get current user's cart
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, items: [] });
    }
    res.json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// POST /api/cart/add — add or update item in cart
const addToCart = async (req, res, next) => {
  try {
    const { productId, name, image, priceCents, quantity } = req.body;

    if (!productId || !name || !image || !priceCents || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'productId, name, image, priceCents, and quantity are required.',
      });
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }

    const existingItem = cart.items.find((i) => i.productId === productId);
    if (existingItem) {
      existingItem.quantity += Number(quantity);
    } else {
      cart.items.push({ productId, name, image, priceCents, quantity: Number(quantity) });
    }

    await cart.save();
    res.json({ success: true, message: 'Item added to cart.', cart });
  } catch (error) {
    next(error);
  }
};

// PUT /api/cart/update — update item quantity
const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'productId and quantity are required.',
      });
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found.' });
    }

    const item = cart.items.find((i) => i.productId === productId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found in cart.' });
    }

    if (Number(quantity) <= 0) {
      // Remove item if quantity is 0 or less
      cart.items = cart.items.filter((i) => i.productId !== productId);
    } else {
      item.quantity = Number(quantity);
    }

    await cart.save();
    res.json({ success: true, message: 'Cart updated.', cart });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cart/remove/:productId — remove a specific item
const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found.' });
    }

    cart.items = cart.items.filter((i) => i.productId !== productId);
    await cart.save();

    res.json({ success: true, message: 'Item removed from cart.', cart });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cart/clear — clear entire cart
const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ success: true, message: 'Cart cleared.' });
  } catch (error) {
    next(error);
  }
};

// POST /api/cart/sync — sync localStorage cart to MongoDB on login
const syncCart = async (req, res, next) => {
  try {
    const { items } = req.body; // Array of { productId, name, image, priceCents, quantity }

    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'items must be an array.' });
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }

    // Merge: for each incoming item, add or update
    items.forEach((incoming) => {
      if (!incoming.productId || !incoming.quantity) return;
      const existing = cart.items.find((i) => i.productId === incoming.productId);
      if (existing) {
        existing.quantity = Math.max(existing.quantity, incoming.quantity);
      } else {
        cart.items.push(incoming);
      }
    });

    await cart.save();
    res.json({ success: true, message: 'Cart synced.', cart });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart, syncCart };
