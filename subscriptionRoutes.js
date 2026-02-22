const express    = require("express");
const router     = express.Router();
const webhookRouter = express.Router();
const {
  getPlans, createCheckout, stripeWebhook,
  getMySubscription, getAllSubscriptions, cancelSubscription,
} = require("../controllers/subscriptionController");
const { protect, authorize } = require("../middleware/authMiddleware");

// Webhook (raw body applied in server.js before mounting)
webhookRouter.post("/", stripeWebhook);

// Regular routes
router.get ("/plans",        getPlans);
router.post("/checkout",     protect, createCheckout);
router.get ("/my",           protect, getMySubscription);
router.get ("/",             protect, authorize("admin"), getAllSubscriptions);
router.put ("/:id/cancel",   protect, cancelSubscription);

module.exports = { router, webhookRouter };
