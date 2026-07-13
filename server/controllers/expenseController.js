const expenseService = require('../services/expenseService');
const balanceService = require('../services/balanceService');
const mlService = require('../services/mlService');
const Settlement = require('../models/Settlement');
const Expense = require('../models/Expense');
const Membership = require('../models/Membership');
const ApiError = require('../utils/ApiError');
const expenseObserver = require('../observers/expenseObserver');

const createExpense = async (req, res, next) => {
  try {
    const expense = await expenseService.createExpense(req.body, req.user._id);
    // Trigger ML training on every expense (not every 10th) — keeps model fresh
    mlService.triggerTraining(expense.groupId);
    return res.status(201).json({ success: true, data: { expense } });
  } catch (err) { next(err); }
};

const updateExpense = async (req, res, next) => {
  try {
    const expense = await expenseService.updateExpense(req.params.id, req.body, req.user._id);
    return res.status(200).json({ success: true, data: { expense } });
  } catch (err) { next(err); }
};

const voidExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findById(id);
    if (!expense) throw new ApiError(404, 'Expense not found.');
    const membership = await Membership.findOne({ userId: req.user._id, groupId: expense.groupId });
    const isCreator = expense.paidBy?.toString() === req.user._id.toString() ||
      (expense.payers && expense.payers.some(p => p.userId.toString() === req.user._id.toString()));
    const isAdmin = membership && membership.role === 'admin';
    if (!isCreator && !isAdmin) throw new ApiError(403, 'Only the expense creator or a group admin can void an expense.');
    const voided = await expenseService.voidExpense(id, req.user._id);
    return res.status(200).json({ success: true, data: { expense: voided } });
  } catch (err) { next(err); }
};

const getGroupExpenses = async (req, res, next) => {
  try {
    const { groupId, category, startDate, endDate, page = 1, limit = 20 } = req.query;
    if (!groupId) throw new ApiError(400, 'groupId query parameter is required.');
    const filter = { groupId, isVoided: false };
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [expenses, total] = await Promise.all([
      Expense.find(filter)
        .populate('paidBy', 'name email')
        .populate('payers.userId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Expense.countDocuments(filter),
    ]);
    return res.status(200).json({
      success: true,
      data: { expenses, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) { next(err); }
};

const getGroupBalances = async (req, res, next) => {
  try {
    const { groupId } = req.query;
    if (!groupId) throw new ApiError(400, 'groupId is required.');
    const balances = await balanceService.calculateGroupBalances(groupId);
    return res.status(200).json({ success: true, data: { balances } });
  } catch (err) { next(err); }
};

const getSettlementPlan = async (req, res, next) => {
  try {
    const { groupId } = req.query;
    if (!groupId) throw new ApiError(400, 'groupId is required.');
    const plan = await balanceService.calculateSettlementPlan(groupId);
    return res.status(200).json({ success: true, data: plan });
  } catch (err) { next(err); }
};

const markSettlementComplete = async (req, res, next) => {
  try {
    const { fromUserId, toUserId, amountPaise, groupId, notes } = req.body;
    if (!fromUserId || !toUserId || !amountPaise || !groupId) {
      throw new ApiError(400, 'fromUserId, toUserId, amountPaise, and groupId are required.');
    }
    // Verify the requester is the debtor (fromUser)
    if (req.user._id.toString() !== fromUserId.toString()) {
      throw new ApiError(403, 'Only the debtor can mark a payment as made.');
    }
    // Create as 'pending' — the creditor must confirm
    const settlement = await Settlement.create({
      fromUserId,
      toUserId,
      amountPaise: parseInt(amountPaise),
      groupId,
      notes: notes || '',
      status: 'pending',
      completedAt: new Date(),
    });
    expenseObserver.emit('settlement.pending', { settlement, groupId });
    return res.status(201).json({ success: true, data: { settlement } });
  } catch (err) { next(err); }
};

const confirmSettlement = async (req, res, next) => {
  try {
    const { id } = req.params;
    const settlement = await Settlement.findById(id);
    if (!settlement) throw new ApiError(404, 'Settlement not found.');
    // Only the creditor (toUser) can confirm
    if (settlement.toUserId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Only the payment recipient can confirm receipt.');
    }
    if (settlement.status !== 'pending') {
      throw new ApiError(400, `Settlement is already ${settlement.status}.`);
    }
    settlement.status = 'confirmed';
    settlement.confirmedAt = new Date();
    await settlement.save();
    expenseObserver.emit('settlement.completed', { settlement, groupId: settlement.groupId });
    return res.status(200).json({ success: true, data: { settlement } });
  } catch (err) { next(err); }
};

const disputeSettlement = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const settlement = await Settlement.findById(id);
    if (!settlement) throw new ApiError(404, 'Settlement not found.');
    if (settlement.toUserId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Only the payment recipient can dispute.');
    }
    if (settlement.status !== 'pending') {
      throw new ApiError(400, `Settlement is already ${settlement.status}.`);
    }
    settlement.status = 'disputed';
    settlement.disputedAt = new Date();
    settlement.disputeReason = reason || 'Payment not received.';
    await settlement.save();
    expenseObserver.emit('settlement.disputed', { settlement, groupId: settlement.groupId });
    return res.status(200).json({ success: true, data: { settlement } });
  } catch (err) { next(err); }
};

const getGroupStats = async (req, res, next) => {
  try {
    const { groupId } = req.query;
    if (!groupId) throw new ApiError(400, 'groupId is required.');
    const stats = await balanceService.getGroupStats(groupId);
    return res.status(200).json({ success: true, data: stats });
  } catch (err) { next(err); }
};

const getSettlementHistory = async (req, res, next) => {
  try {
    const { groupId } = req.query;
    if (!groupId) throw new ApiError(400, 'groupId is required.');
    const settlements = await Settlement.find({ groupId })
      .populate('fromUserId', 'name email')
      .populate('toUserId', 'name email')
      .sort({ completedAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: { settlements } });
  } catch (err) { next(err); }
};

const getPendingSettlements = async (req, res, next) => {
  try {
    const { groupId } = req.query;
    if (!groupId) throw new ApiError(400, 'groupId is required.');
    const settlements = await Settlement.find({ groupId, status: 'pending' })
      .populate('fromUserId', 'name email')
      .populate('toUserId', 'name email')
      .lean();
    return res.status(200).json({ success: true, data: { settlements } });
  } catch (err) { next(err); }
};

const checkAnomaly = async (req, res, next) => {
  try {
    const { groupId, category, amount } = req.body;
    const amountPaise = Math.round(parseFloat(amount) * 100);
    const result = await mlService.checkAnomaly(groupId, category, amountPaise);
    return res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
};

module.exports = {
  createExpense, updateExpense, voidExpense,
  getGroupExpenses, getGroupBalances, getSettlementPlan,
  markSettlementComplete, confirmSettlement, disputeSettlement,
  getGroupStats, getSettlementHistory, getPendingSettlements,
  checkAnomaly,
};
