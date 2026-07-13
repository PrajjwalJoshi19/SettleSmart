const mongoose = require('mongoose');

const splitEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amountPaise: { type: Number, required: true, min: 0 },
    percentage: { type: Number },
  },
  { _id: false }
);

// For multi-payer: who put in how much money toward this expense
const payerEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amountPaise: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    amountPaise: { type: Number, required: [true, 'Amount is required'], min: [1, 'Amount must be positive'] },
    category: {
      type: String,
      enum: ['food', 'travel', 'rent', 'utilities', 'entertainment', 'other'],
      required: true,
    },
    // Single-payer mode (backward compat)
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Multi-payer mode: if populated, overrides paidBy for balance calculations
    payers: [payerEntrySchema],
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    splitType: { type: String, enum: ['equal', 'percentage', 'exact'], required: true },
    splits: [splitEntrySchema],
    isSettled: { type: Boolean, default: false },
    isVoided: { type: Boolean, default: false },
    voidedAt: { type: Date },
    voidedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String, maxlength: 1000, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

expenseSchema.index({ groupId: 1, isVoided: 1 });
expenseSchema.index({ paidBy: 1 });

module.exports = mongoose.model('Expense', expenseSchema);

