const SplitStrategy = require('./SplitStrategy');
const ApiError = require('../utils/ApiError');

class ExactSplit extends SplitStrategy {
  constructor() {
    super('exact');
  }

  calculate(totalAmountPaise, members, splitData) {
    if (!splitData || splitData.length === 0) {
      throw new ApiError(400, 'Exact split requires amountPaise for each member.');
    }

    const splitSum = splitData.reduce((acc, s) => acc + parseInt(s.amountPaise, 10), 0);
    if (splitSum !== totalAmountPaise) {
      const diff = totalAmountPaise - splitSum;
      throw new ApiError(
        400,
        `Exact amounts must sum to total. Difference: ${diff > 0 ? '+' : ''}${diff} paise.`
      );
    }

    return splitData.map(s => ({
      userId: s.userId,
      amountPaise: parseInt(s.amountPaise, 10),
    }));
  }
}

module.exports = ExactSplit;
