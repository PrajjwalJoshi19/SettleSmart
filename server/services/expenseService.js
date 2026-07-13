const Expense = require('../models/Expense');
const Membership = require('../models/Membership');
const ApiError = require('../utils/ApiError');
const expenseObserver = require('../observers/expenseObserver');
const EqualSplit = require('../strategies/EqualSplit');
const PercentageSplit = require('../strategies/PercentageSplit');
const ExactSplit = require('../strategies/ExactSplit');

const strategyRegistry = {
  equal: new EqualSplit(),
  percentage: new PercentageSplit(),
  exact: new ExactSplit(),
};

async function createExpense(expenseData, creatorId) {
  const { title, amount, category, paidBy, payers, groupId, splitType, splitData, notes } = expenseData;

  const totalAmountPaise = Math.round(parseFloat(amount) * 100);
  if (!totalAmountPaise || totalAmountPaise <= 0) {
    throw new ApiError(400, 'Amount must be a positive number.');
  }

  // Multi-payer validation: amounts must sum to total
  let payersArray = null;
  if (payers && payers.length > 0) {
    const payerSum = payers.reduce((s, p) => s + Math.round(parseFloat(p.amountPaise) * 100 / 100), 0);
    const computedSum = payers.reduce((s, p) => s + p.amountPaise, 0);
    if (Math.abs(computedSum - totalAmountPaise) > 1) {
      throw new ApiError(400, `Payer contributions (₹${computedSum / 100}) must sum to total (₹${totalAmountPaise / 100}).`);
    }
    payersArray = payers;
  } else if (!paidBy) {
    throw new ApiError(400, 'Either paidBy or payers is required.');
  }

  const strategy = strategyRegistry[splitType];
  if (!strategy) {
    throw new ApiError(400, `Invalid split type "${splitType}". Must be: equal, percentage, or exact.`);
  }

  const memberships = await Membership.find({ groupId }).populate('userId', 'name email');
  if (memberships.length === 0) {
    throw new ApiError(404, 'Group not found or has no members.');
  }

  const members = memberships.map(m => m.userId);

  if (!payersArray) {
    const payerIsMember = members.some(m => m._id.toString() === paidBy.toString());
    if (!payerIsMember) throw new ApiError(400, 'Payer must be a member of the group.');
  }

  // For equal split, use splitData if provided (which contains participants subset)
  // otherwise fall back to all members
  const splitMembers = splitData && splitData.length > 0
    ? splitData.map(s => members.find(m => m._id.toString() === s.userId.toString()) || { _id: s.userId })
    : members;

  const splits = strategy.calculate(totalAmountPaise, splitMembers, splitData || []);

  const expense = await Expense.create({
    title,
    amountPaise: totalAmountPaise,
    category,
    paidBy: payersArray ? (payersArray[0]?.userId || null) : paidBy,
    payers: payersArray || [],
    groupId,
    splitType,
    splits,
    notes: notes || '',
    isSettled: false,
    isVoided: false,
  });

  expenseObserver.emit('expense.created', { expense, groupId, members, creatorId });
  return expense;
}

async function updateExpense(expenseId, expenseData, userId) {
  const expense = await Expense.findById(expenseId);
  if (!expense) throw new ApiError(404, 'Expense not found.');
  if (expense.isVoided) throw new ApiError(400, 'Cannot edit a voided expense.');

  const membership = await Membership.findOne({ userId, groupId: expense.groupId });
  const isCreator = expense.paidBy?.toString() === userId.toString() ||
    (expense.payers && expense.payers.some(p => p.userId.toString() === userId.toString()));
  const isAdmin = membership && membership.role === 'admin';
  if (!isCreator && !isAdmin) {
    throw new ApiError(403, 'Only the expense creator or a group admin can edit this expense.');
  }

  const { title, amount, category, paidBy, payers, splitType, splitData, notes } = expenseData;
  const totalAmountPaise = Math.round(parseFloat(amount) * 100);
  if (!totalAmountPaise || totalAmountPaise <= 0) throw new ApiError(400, 'Amount must be a positive number.');

  let payersArray = null;
  if (payers && payers.length > 0) {
    const computedSum = payers.reduce((s, p) => s + p.amountPaise, 0);
    if (Math.abs(computedSum - totalAmountPaise) > 1) {
      throw new ApiError(400, `Payer contributions must sum to total.`);
    }
    payersArray = payers;
  }

  const strategy = strategyRegistry[splitType];
  if (!strategy) throw new ApiError(400, `Invalid split type "${splitType}".`);

  const memberships = await Membership.find({ groupId: expense.groupId }).populate('userId', 'name email');
  const members = memberships.map(m => m.userId);

  const splitMembers = splitData && splitData.length > 0
    ? splitData.map(s => members.find(m => m._id.toString() === s.userId.toString()) || { _id: s.userId })
    : members;

  const splits = strategy.calculate(totalAmountPaise, splitMembers, splitData || []);

  expense.title = title || expense.title;
  expense.amountPaise = totalAmountPaise;
  expense.category = category || expense.category;
  expense.splitType = splitType || expense.splitType;
  expense.splits = splits;
  expense.notes = notes !== undefined ? notes : expense.notes;
  if (payersArray) {
    expense.payers = payersArray;
    expense.paidBy = payersArray[0]?.userId || expense.paidBy;
  } else if (paidBy) {
    expense.paidBy = paidBy;
    expense.payers = [];
  }

  await expense.save();
  expenseObserver.emit('expense.updated', { expense, groupId: expense.groupId });
  return expense;
}

async function voidExpense(expenseId, userId) {
  const expense = await Expense.findById(expenseId);
  if (!expense) throw new ApiError(404, 'Expense not found.');
  if (expense.isVoided) throw new ApiError(400, 'This expense has already been voided.');

  expense.isVoided = true;
  expense.voidedAt = new Date();
  expense.voidedBy = userId;
  await expense.save();

  expenseObserver.emit('expense.voided', { expense, groupId: expense.groupId });
  return expense;
}

module.exports = { createExpense, updateExpense, voidExpense };
