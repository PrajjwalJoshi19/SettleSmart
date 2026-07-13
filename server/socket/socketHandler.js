const expenseObserver = require('../observers/expenseObserver');

function initSocketHandler(io) {
  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    socket.on('join:group', (groupId) => {
      socket.join(`group:${groupId}`);
      console.log(`[Socket] ${socket.id} joined group:${groupId}`);
    });

    socket.on('leave:group', (groupId) => {
      socket.leave(`group:${groupId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  expenseObserver.on('expense.created', ({ expense, groupId }) => {
    io.to(`group:${groupId.toString()}`).emit('expense:new', { expense });
  });

  expenseObserver.on('expense.updated', ({ expense, groupId }) => {
    io.to(`group:${groupId.toString()}`).emit('expense:updated', { expense });
  });

  expenseObserver.on('expense.voided', ({ expense, groupId }) => {
    io.to(`group:${groupId.toString()}`).emit('expense:voided', { expenseId: expense._id });
  });

  // Settlement pending: debtor marked as paid, awaiting creditor confirmation
  expenseObserver.on('settlement.pending', ({ settlement, groupId }) => {
    io.to(`group:${groupId.toString()}`).emit('settlement:pending', { settlement });
  });

  // Settlement confirmed: creditor confirmed receipt, balances clear
  expenseObserver.on('settlement.completed', ({ settlement, groupId }) => {
    io.to(`group:${groupId.toString()}`).emit('settlement:completed', { settlement });
  });

  // Settlement disputed: creditor says money never arrived
  expenseObserver.on('settlement.disputed', ({ settlement, groupId }) => {
    io.to(`group:${groupId.toString()}`).emit('settlement:disputed', { settlement });
  });

  expenseObserver.on('membership.changed', ({ type, user, group }) => {
    io.to(`group:${group._id.toString()}`).emit('membership:changed', { type, userId: user._id });
  });
}

module.exports = { initSocketHandler };
