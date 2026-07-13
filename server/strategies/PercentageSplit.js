const SplitStrategy = require('./SplitStrategy');
const ApiError = require('../utils/ApiError');

class PercentageSplit extends SplitStrategy {
  constructor() {
    super('percentage');
  }

  calculate(totalAmountPaise, members, splitData) {
    if (!splitData || splitData.length !== members.length) {
      throw new ApiError(400, `Percentage split requires exactly ${members.length} entries.`);
    }

    const sum = splitData.reduce((acc, s) => acc + parseFloat(s.percentage || 0), 0);
    if (Math.abs(sum - 100) > 0.01) {
      throw new ApiError(400, `Percentages must sum to 100. Current sum: ${sum.toFixed(2)}%.`);
    }

    const results = splitData.map(s => ({
      userId: s.userId,
      amountPaise: Math.floor(totalAmountPaise * parseFloat(s.percentage) / 100),
      percentage: parseFloat(s.percentage),
    }));

    const currentSum = results.reduce((acc, r) => acc + r.amountPaise, 0);
    const remainder = totalAmountPaise - currentSum;
    if (remainder > 0) {
      const highestIdx = results.reduce(
        (maxIdx, r, idx, arr) => (r.percentage > arr[maxIdx].percentage ? idx : maxIdx),
        0
      );
      results[highestIdx].amountPaise += remainder;
    }

    return results;
  }
}

module.exports = PercentageSplit;
