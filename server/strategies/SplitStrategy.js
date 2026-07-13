class SplitStrategy {
  constructor(name) {
    this.name = name;
  }

  /**
   * Calculate the split for an expense.
   * @param {number} totalAmountPaise - Total expense amount in paise
   * @param {Array} members - Array of member objects with _id or userId
   * @param {Array} splitData - Additional split data (percentages, exact amounts, etc.)
   * @returns {Array} Array of { userId, amountPaise } objects
   */
  calculate(totalAmountPaise, members, splitData) {
    throw new Error(`${this.constructor.name} must implement calculate()`);
  }
}

module.exports = SplitStrategy;
