const mongoose = require('mongoose');

const settlementSchema = new mongoose.Schema(
  {
    fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    toUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amountPaise: { type: Number, required: true, min: 1 },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    // 'pending'  = debtor clicked Mark Paid, awaiting creditor confirmation
    // 'confirmed' = creditor confirmed receipt — balance clears
    // 'disputed'  = creditor says they didn't receive the money
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'disputed'],
      default: 'confirmed', // existing records treated as confirmed
    },
    completedAt: { type: Date, default: Date.now },
    confirmedAt: { type: Date },
    disputedAt: { type: Date },
    disputeReason: { type: String, maxlength: 500, default: '' },
    notes: { type: String, maxlength: 500, default: '' },
  },
  { timestamps: false }
);

settlementSchema.index({ groupId: 1 });
settlementSchema.index({ fromUserId: 1, toUserId: 1 });
settlementSchema.index({ groupId: 1, status: 1 });

module.exports = mongoose.model('Settlement', settlementSchema);

