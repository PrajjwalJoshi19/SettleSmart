const axios = require('axios');

const ML_BASE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';
const ML_TIMEOUT = 5000;

async function getExpensesForML(groupId) {
  const Expense = require('../models/Expense');
  const Membership = require('../models/Membership');
  const memberCount = await Membership.countDocuments({ groupId });
  const expenses = await Expense.find({ groupId, isVoided: false }).lean();
  return expenses.map(e => ({
    category: e.category,
    amountPaise: e.amountPaise,
    memberCount,
    splitType: e.splitType,
  }));
}

async function triggerTraining(groupId) {
  try {
    const expenses = await getExpensesForML(groupId);
    await axios.post(
      `${ML_BASE_URL}/api/train`,
      { group_id: groupId.toString(), expenses },
      { timeout: ML_TIMEOUT }
    );
    console.log(`[MLService] Training triggered for group ${groupId}`);
  } catch (err) {
    console.error('[MLService] Training failed (non-fatal):', err.message);
  }
}

// Checks if an expense amount is a statistical outlier for this category in this group.
// Returns { is_anomaly, severity?, group_average_paise?, reason }
async function checkAnomaly(groupId, category, amountPaise) {
  try {
    const Expense = require('../models/Expense');
    const Membership = require('../models/Membership');
    const historicalExpenses = await Expense.find({ groupId, category, isVoided: false })
      .select('amountPaise')
      .lean();
    const mc = await Membership.countDocuments({ groupId });
    const r = await axios.post(
      `${ML_BASE_URL}/api/check-anomaly`,
      {
        group_id: groupId.toString(),
        category,
        amount_paise: amountPaise,
        member_count: mc,
        historical_expenses: historicalExpenses.map(e => ({
          amountPaise: e.amountPaise,
          memberCount: mc,
        })),
      },
      { timeout: ML_TIMEOUT }
    );
    return r.data;
  } catch (err) {
    console.error('[MLService] Anomaly check failed (non-fatal):', err.message);
    return { is_anomaly: false, reason: 'ml_service_unavailable' };
  }
}

module.exports = { triggerTraining, checkAnomaly };
