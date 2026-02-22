const Stripe       = require("stripe");
const Subscription = require("../models/Subscription");
const User         = require("../models/User");
const AppError     = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

// ─── Plan catalog
const PLAN_CATALOG = {
  Starter: {
    price:    49,
    features: [
      "Up to 5 servers",
      "10 GB cloud storage",
      "Basic server monitoring",
      "Email support (48h SLA)",
      "Uptime alerts",
    ],
  },
  Pro: {
    price:    149,
    features: [
      "Up to 25 servers",
      "100 GB cloud storage",
      "Advanced monitoring & alerts",
      "Priority support (8h SLA)",
      "REST API access",
      "Custom dashboards",
      "Ticket analytics",
    ],
  },
  Enterprise: {
    price:    499,
    features: [
      "Unlimited servers",
      "1 TB cloud storage",
      "Real-time monitoring",
      "24/7 phone & email support",
      "99.99% uptime SLA",
      "Dedicated account manager",
      "Custom integrations",
      "White-glove onboarding",
    ],
  },
};

// @route  GET /api/subscriptions/plans
// @access Public
const getPlans = asyncHandler(async (_req, res) => {
  res.json({ success: true, plans: PLAN_CATALOG });
});

// @route  POST /api/subscriptions/checkout
// @access Client
const createCheckout = asyncHandler(async (req, res) => {
  if (!stripe) throw new AppError("Payment provider not configured", 503);

  const { planName, billingCycle = "monthly" } = req.body;
  const plan = PLAN_CATALOG[planName];
  if (!plan) throw new AppError("Invalid plan", 400);

  const unitAmount = billingCycle === "annual"
    ? plan.price * 10 * 100  // 2 months free
    : plan.price * 100;

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode:                 "subscription",
    customer_email:       req.user.email,
    metadata:             { userId: req.user._id.toString(), planName, billingCycle },
    line_items: [{
      price_data: {
        currency:     "usd",
        product_data: {
          name:        `CloudCore ${planName}`,
          description: plan.features.slice(0, 3).join(" · "),
        },
        unit_amount: unitAmount,
        recurring:   { interval: billingCycle === "annual" ? "year" : "month" },
      },
      quantity: 1,
    }],
    success_url: `${process.env.CLIENT_URL}/dashboard?payment=success&plan=${planName}`,
    cancel_url:  `${process.env.CLIENT_URL}/pricing?payment=cancelled`,
    subscription_data: { trial_period_days: 14 },
  });

  res.json({ success: true, url: session.url, sessionId: session.id });
});

// @route  POST /api/subscriptions/webhook (raw body)
// @access Stripe
const stripeWebhook = asyncHandler(async (req, res) => {
  if (!stripe) return res.json({ received: true });

  const sig = req.headers["stripe-signature"];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    throw new AppError(`Webhook verification failed: ${err.message}`, 400);
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const { userId, planName, billingCycle } = session.metadata;
      const plan = PLAN_CATALOG[planName];

      const startDate  = new Date();
      const expiryDate = new Date();
      billingCycle === "annual"
        ? expiryDate.setFullYear(expiryDate.getFullYear() + 1)
        : expiryDate.setMonth(expiryDate.getMonth() + 1);

      await Subscription.findOneAndUpdate(
        { userId, status: "active" },
        { status: "cancelled", cancelledAt: new Date() },
      );

      await Subscription.create({
        userId, planName, billingCycle,
        price:                session.amount_total / 100,
        status:               "active",
        startDate, expiryDate,
        stripeSubscriptionId: session.subscription,
        stripeCustomerId:     session.customer,
        features:             plan.features,
      });

      await User.findByIdAndUpdate(userId, { isApproved: true });
      break;
    }

    case "invoice.payment_failed": {
      const sub = await Subscription.findOne({
        stripeSubscriptionId: event.data.object.subscription,
      });
      if (sub) { sub.status = "past_due"; await sub.save(); }
      break;
    }

    case "customer.subscription.deleted": {
      const sub = await Subscription.findOne({
        stripeSubscriptionId: event.data.object.id,
      });
      if (sub) { sub.status = "cancelled"; sub.cancelledAt = new Date(); await sub.save(); }
      break;
    }
  }

  res.json({ received: true });
});

// @route  GET /api/subscriptions/my
// @access Client
const getMySubscription = asyncHandler(async (req, res) => {
  const sub = await Subscription.findOne({ userId: req.user._id, status: { $in: ["active", "trialing"] } })
    .sort({ createdAt: -1 });
  res.json({ success: true, subscription: sub });
});

// @route  GET /api/subscriptions
// @access Admin
const getAllSubscriptions = asyncHandler(async (req, res) => {
  const { plan, status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (plan)   query.planName = plan;
  if (status) query.status   = status;

  const skip  = (Number(page) - 1) * Number(limit);
  const total = await Subscription.countDocuments(query);
  const subs  = await Subscription.find(query)
    .populate("userId", "name email company")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({ success: true, subscriptions: subs, total, totalPages: Math.ceil(total / Number(limit)) });
});

// @route  PUT /api/subscriptions/:id/cancel
// @access Client
const cancelSubscription = asyncHandler(async (req, res) => {
  const sub = await Subscription.findOne({ _id: req.params.id, userId: req.user._id });
  if (!sub) throw new AppError("Subscription not found", 404);

  if (stripe && sub.stripeSubscriptionId) {
    await stripe.subscriptions.cancel(sub.stripeSubscriptionId);
  }

  sub.status      = "cancelled";
  sub.cancelledAt = new Date();
  sub.cancelReason = req.body.reason || "User requested cancellation";
  await sub.save();

  res.json({ success: true, message: "Subscription cancelled" });
});

module.exports = {
  getPlans, createCheckout, stripeWebhook,
  getMySubscription, getAllSubscriptions, cancelSubscription,
  PLAN_CATALOG,
};
