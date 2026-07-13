const nodemailer = require('nodemailer');
const expenseObserver = require('../observers/expenseObserver');
const Group = require('../models/Group');

const fmt = (paise) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paise / 100);

const isConfigured = () =>
  process.env.EMAIL_APP_PASSWORD &&
  process.env.EMAIL_APP_PASSWORD !== 'FILL_IN_GMAIL_APP_PASSWORD';

const transporter = () =>
  nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_APP_PASSWORD },
  });

expenseObserver.on('expense.created', async ({ expense, groupId, members, creatorId }) => {
  try {
    if (!isConfigured()) return;
    const group = await Group.findById(groupId);
    if (!group) return;
    const t = transporter();
    const recipients = members.filter(m => m._id.toString() !== creatorId.toString());
    for (const member of recipients) {
      if (!member.email) continue;
      await t.sendMail({
        from: `"SettleSmart" <${process.env.EMAIL_USER}>`,
        to: member.email,
        subject: `New expense in ${group.name}`,
        html: `<div style="font-family:sans-serif">
          <h2 style="color:#10B981">SettleSmart</h2>
          <p>New expense in <strong>${group.name}</strong>:</p>
          <p><strong>${expense.title}</strong> — ${fmt(expense.amountPaise)}</p>
          <p style="color:#6b7280;font-size:0.9em">Log in to see your updated balance.</p>
        </div>`,
      });
    }
  } catch (err) {
    console.error('[NotificationService] expense.created email failed:', err.message);
  }
});

expenseObserver.on('membership.changed', async ({ type, user, group }) => {
  try {
    if (!isConfigured() || !user.email) return;
    const t = transporter();
    const action = type === 'added' ? 'added to' : 'removed from';
    await t.sendMail({
      from: `"SettleSmart" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: `You've been ${action} ${group.name} on SettleSmart`,
      html: `<div style="font-family:sans-serif">
        <h2 style="color:#10B981">SettleSmart</h2>
        <p>You have been <strong>${action}</strong> the group <strong>${group.name}</strong>.</p>
      </div>`,
    });
  } catch (err) {
    console.error('[NotificationService] membership email failed:', err.message);
  }
});

module.exports = {};
