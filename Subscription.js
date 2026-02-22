const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: String,
  amount:        Number,
  currency:      { type: String, default: "USD" },
  status:        { type: String, enum: ["paid", "pending", "failed"], default: "paid" },
  paidAt:        Date,
  invoiceUrl:    String,
  periodStart:   Date,
  periodEnd:     Date,
});

const subscriptionSchema = new mongoose.Schema(
  {
    userId:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    planName: {
      type:     String,
      required: true,
      enum:     ["Starter", "Pro", "Enterprise"],
    },
    price:        { type: Number, required: true },
    currency:     { type: String, default: "USD" },
    billingCycle: { type: String, enum: ["monthly", "annual"], default: "monthly" },
    status: {
      type:    String,
      enum:    ["active", "trialing", "past_due", "cancelled", "expired"],
      default: "active",
    },
    startDate:  { type: Date, required: true },
    expiryDate: { type: Date, required: true },
    trialEnd:   Date,

    // Stripe
    stripeSubscriptionId: { type: String, index: true },
    stripeCustomerId:     String,
    stripePaymentMethod:  String,

    features: [String],
    invoices: [invoiceSchema],

    cancelledAt:   Date,
    cancelReason:  String,
    autoRenew:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

subscriptionSchema.index({ userId: 1, status: 1 });

// Check if subscription is active right now
subscriptionSchema.methods.isActive = function () {
  return this.status === "active" && this.expiryDate > new Date();
};

module.exports = mongoose.model("Subscription", subscriptionSchema);
