const SplitStrategy = require('./SplitStrategy');

class EqualSplit extends SplitStrategy {
  constructor() {
    super('equal');
  }

  calculate(totalAmountPaise, members, splitData) {
    const count = members.length;
    const perPerson = Math.floor(totalAmountPaise / count);
    const remainder = totalAmountPaise - perPerson * count;

    return members.map((member, index) => ({
      userId: member._id || member.userId,
      amountPaise: index === count - 1 ? perPerson + remainder : perPerson,
    }));
  }
}

module.exports = EqualSplit;
