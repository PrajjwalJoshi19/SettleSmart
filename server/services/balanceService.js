const Expense = require('../models/Expense');
const Settlement = require('../models/Settlement');
const User = require('../models/User');
const mongoose = require('mongoose');
const { simplifyDebts } = require('../algorithms/debtSimplification');

async function calculateGroupBalances(groupId) {
  const expenses = await Expense.find({ groupId, isVoided: false });

  const balanceMap = new Map();

  for (const expense of expenses) {
    // Multi-payer: credit each contributor their amount
    if (expense.payers && expense.payers.length > 0) {
      for (const payer of expense.payers) {
        const uid = payer.userId.toString();
        balanceMap.set(uid, (balanceMap.get(uid) || 0) + payer.amountPaise);
      }
    } else {
      // Single-payer (backward compat)
      const payerId = expense.paidBy.toString();
      balanceMap.set(payerId, (balanceMap.get(payerId) || 0) + expense.amountPaise);
    }

    // Debit each participant their share
    for (const split of expense.splits) {
      const memberId = split.userId.toString();
      balanceMap.set(memberId, (balanceMap.get(memberId) || 0) - split.amountPaise);
    }
  }

  // Only subtract CONFIRMED settlements — pending ones don't affect balances yet
  const settlements = await Settlement.find({ groupId, status: 'confirmed' });
  for (const s of settlements) {
    const from = s.fromUserId.toString();
    const to = s.toUserId.toString();
    balanceMap.set(from, (balanceMap.get(from) || 0) + s.amountPaise);
    balanceMap.set(to, (balanceMap.get(to) || 0) - s.amountPaise);
  }

  const userIds = Array.from(balanceMap.keys());
  const users = await User.find({ _id: { $in: userIds } }).select('name email');
  const userMap = new Map(users.map(u => [u._id.toString(), u]));

  const balances = userIds.map(uid => {
    const user = userMap.get(uid);
    return {
      userId: uid,
      name: user ? user.name : 'Unknown',
      email: user ? user.email : '',
      netBalancePaise: balanceMap.get(uid),
    };
  });

  return balances.sort((a, b) => b.netBalancePaise - a.netBalancePaise);
}

async function calculateSettlementPlan(groupId) {
  const balances = await calculateGroupBalances(groupId);
  // Filter near-zero balances (rounding dust) before running algorithm
  const nonZero = balances.filter(b => Math.abs(b.netBalancePaise) > 1);
  const transactions = simplifyDebts(nonZero);
  return {
    transactions,
    totalTransactions: transactions.length,
    totalAmountPaise: transactions.reduce((sum, t) => sum + t.amountPaise, 0),
  };
}

async function getGroupStats(groupId) {
  const gid = mongoose.Types.ObjectId.createFromHexString(groupId.toString());
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const [categoryStats, memberStats, monthlyStats] = await Promise.all([
    Expense.aggregate([
      { $match: { groupId: gid, isVoided: false } },
      { $group: { _id: '$category', totalPaise: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
      { $sort: { totalPaise: -1 } },
    ]),
    Expense.aggregate([
      { $match: { groupId: gid, isVoided: false } },
      { $group: { _id: '$paidBy', totalPaise: { $sum: '$amountPaise' }, count: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { userId: '$_id', name: '$user.name', totalPaise: 1, count: 1 } },
      { $sort: { totalPaise: -1 } },
    ]),
    Expense.aggregate([
      { $match: { groupId: gid, isVoided: false, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          totalPaise: { $sum: '$amountPaise' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
  ]);

  const expenseCount = await Expense.countDocuments({ groupId: gid, isVoided: false });
  const totalAgg = await Expense.aggregate([
    { $match: { groupId: gid, isVoided: false } },
    { $group: { _id: null, total: { $sum: '$amountPaise' } } },
  ]);
  const totalSpend = totalAgg[0]?.total || 0;
  const avgExpense = expenseCount > 0 ? Math.round(totalSpend / expenseCount) : 0;

  return {
    totalSpend,
    expenseCount,
    avgExpense,
    categoryBreakdown: categoryStats,
    memberBreakdown: memberStats,
    monthlyBreakdown: monthlyStats,
  };
}

module.exports = { calculateGroupBalances, calculateSettlementPlan, getGroupStats };
