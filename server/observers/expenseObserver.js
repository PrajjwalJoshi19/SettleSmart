const EventEmitter = require('events');

const expenseObserver = new EventEmitter();
expenseObserver.setMaxListeners(20);

module.exports = expenseObserver;
