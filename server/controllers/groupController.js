const Group = require('../models/Group');
const Membership = require('../models/Membership');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const expenseObserver = require('../observers/expenseObserver');

const createGroup = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) throw new ApiError(400, 'Group name is required.');
    const group = await Group.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      currency: 'INR',
      createdBy: req.user._id,
    });
    await Membership.create({ userId: req.user._id, groupId: group._id, role: 'admin' });
    return res.status(201).json({ success: true, data: { group } });
  } catch (err) {
    next(err);
  }
};

const getMyGroups = async (req, res, next) => {
  try {
    const memberships = await Membership.find({ userId: req.user._id }).populate('groupId').lean();
    const groups = memberships
      .filter(m => m.groupId)
      .map(m => ({ ...m.groupId, userRole: m.role, joinedAt: m.joinedAt }));
    return res.status(200).json({ success: true, data: { groups } });
  } catch (err) {
    next(err);
  }
};

const getGroup = async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const group = await Group.findById(groupId);
    if (!group) throw new ApiError(404, 'Group not found.');
    const requesterMembership = await Membership.findOne({ userId: req.user._id, groupId });
    if (!requesterMembership) throw new ApiError(403, 'You are not a member of this group.');
    const memberships = await Membership.find({ groupId })
      .populate('userId', 'name email avatar')
      .lean();
    const members = memberships.map(m => ({ ...m.userId, role: m.role, joinedAt: m.joinedAt }));
    return res.status(200).json({
      success: true,
      data: { group, members, userRole: requesterMembership.role },
    });
  } catch (err) {
    next(err);
  }
};

const addMember = async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const { email } = req.body;
    if (!email) throw new ApiError(400, 'Email is required.');
    const requesterMembership = await Membership.findOne({ userId: req.user._id, groupId });
    if (!requesterMembership || requesterMembership.role !== 'admin') {
      throw new ApiError(403, 'Only group admins can add members.');
    }
    const targetUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (!targetUser) {
      throw new ApiError(
        400,
        'No account found with that email. Ask them to register on SettleSmart first.'
      );
    }
    const existingMembership = await Membership.findOne({ userId: targetUser._id, groupId });
    if (existingMembership) {
      throw new ApiError(400, `${targetUser.name} is already a member of this group.`);
    }
    const membership = await Membership.create({ userId: targetUser._id, groupId, role: 'member' });
    const group = await Group.findById(groupId);
    expenseObserver.emit('membership.changed', { type: 'added', user: targetUser, group });
    return res.status(201).json({ success: true, data: { membership, user: targetUser } });
  } catch (err) {
    next(err);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const { groupId, userId } = req.params;
    const requesterMembership = await Membership.findOne({ userId: req.user._id, groupId });
    if (!requesterMembership || requesterMembership.role !== 'admin') {
      throw new ApiError(403, 'Only group admins can remove members.');
    }
    const group = await Group.findById(groupId);
    if (!group) throw new ApiError(404, 'Group not found.');
    if (group.createdBy.toString() === userId) {
      throw new ApiError(400, 'The group creator cannot be removed.');
    }
    const membership = await Membership.findOneAndDelete({ userId, groupId });
    if (!membership) throw new ApiError(404, 'Membership not found.');
    const removedUser = await User.findById(userId);
    if (removedUser) {
      expenseObserver.emit('membership.changed', { type: 'removed', user: removedUser, group });
    }
    return res.status(200).json({ success: true, data: { message: 'Member removed successfully.' } });
  } catch (err) {
    next(err);
  }
};

module.exports = { createGroup, getMyGroups, getGroup, addMember, removeMember };
