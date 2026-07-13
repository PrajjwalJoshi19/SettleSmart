class MaxHeap {
  constructor() {
    this.heap = [];
  }

  insert(item) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  extractMax() {
    if (this.heap.length === 0) return null;
    const max = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return max;
  }

  size() {
    return this.heap.length;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].value >= this.heap[i].value) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let largest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.heap[left].value > this.heap[largest].value) largest = left;
      if (right < n && this.heap[right].value > this.heap[largest].value) largest = right;
      if (largest === i) break;
      [this.heap[largest], this.heap[i]] = [this.heap[i], this.heap[largest]];
      i = largest;
    }
  }
}

function simplifyDebts(people) {
  const transactions = [];
  const creditorHeap = new MaxHeap();
  const debtorHeap = new MaxHeap();

  for (const person of people) {
    if (person.netBalancePaise > 0) {
      creditorHeap.insert({ value: person.netBalancePaise, data: person });
    } else if (person.netBalancePaise < 0) {
      debtorHeap.insert({ value: -person.netBalancePaise, data: person });
    }
  }

  while (creditorHeap.size() > 0 && debtorHeap.size() > 0) {
    const maxCreditor = creditorHeap.extractMax();
    const maxDebtor = debtorHeap.extractMax();
    const amount = Math.min(maxCreditor.value, maxDebtor.value);

    transactions.push({
      fromUserId: maxDebtor.data.userId,
      fromName: maxDebtor.data.name,
      toUserId: maxCreditor.data.userId,
      toName: maxCreditor.data.name,
      amountPaise: amount,
    });

    const cRem = maxCreditor.value - amount;
    const dRem = maxDebtor.value - amount;
    if (cRem > 0) creditorHeap.insert({ value: cRem, data: maxCreditor.data });
    if (dRem > 0) debtorHeap.insert({ value: dRem, data: maxDebtor.data });
  }

  return transactions;
}

module.exports = { simplifyDebts, MaxHeap };

if (require.main === module) {
  console.log('=== Debt Simplification Tests ===');
  const t1 = simplifyDebts([
    { userId: 'u1', name: 'Prajjwal', netBalancePaise: 30000 },
    { userId: 'u2', name: 'Rahul', netBalancePaise: -20000 },
    { userId: 'u3', name: 'Priya', netBalancePaise: -10000 },
  ]);
  console.log('Test1 (expect 2):', t1.length, t1.map(t => `${t.fromName}->₹${t.amountPaise / 100}->${t.toName}`));

  const t2 = simplifyDebts([
    { userId: 'u1', name: 'A', netBalancePaise: 50000 },
    { userId: 'u2', name: 'B', netBalancePaise: 30000 },
    { userId: 'u3', name: 'C', netBalancePaise: -40000 },
    { userId: 'u4', name: 'D', netBalancePaise: -40000 },
  ]);
  console.log('Test2 (expect 3):', t2.length, t2.map(t => `${t.fromName}->₹${t.amountPaise / 100}->${t.toName}`));

  const t3 = simplifyDebts([
    { userId: 'u1', name: 'X', netBalancePaise: 15000 },
    { userId: 'u2', name: 'Y', netBalancePaise: -15000 },
  ]);
  console.log('Test3 (expect 1):', t3.length, t3.map(t => `${t.fromName}->₹${t.amountPaise / 100}->${t.toName}`));
}
