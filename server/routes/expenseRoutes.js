const express = require('express');
const router = express.Router();
const {
  createExpense, updateExpense, voidExpense,
  getGroupExpenses, getGroupBalances, getSettlementPlan,
  markSettlementComplete, confirmSettlement, disputeSettlement,
  getGroupStats, getSettlementHistory, getPendingSettlements,
  checkAnomaly,
} = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');

router.use(protect);

// Static/named routes FIRST — must come before wildcard /:id
router.post('/', createExpense);
router.get('/', getGroupExpenses);
router.get('/balances', getGroupBalances);
router.get('/settlement', getSettlementPlan);
router.get('/settlement-history', getSettlementHistory);
router.get('/settlement-pending', getPendingSettlements);
router.get('/stats', getGroupStats);

router.post('/settle', markSettlementComplete);
router.patch('/settle/:id/confirm', confirmSettlement);
router.patch('/settle/:id/dispute', disputeSettlement);

router.post('/check-anomaly', checkAnomaly);

// Wildcard /:id routes LAST
router.patch('/:id/void', voidExpense);   // more specific first
router.patch('/:id', updateExpense);

module.exports = router;
