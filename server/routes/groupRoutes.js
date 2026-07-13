const express = require('express');
const router = express.Router();
const {
  createGroup,
  getMyGroups,
  getGroup,
  addMember,
  removeMember,
} = require('../controllers/groupController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/mine', getMyGroups);
router.post('/', createGroup);
router.get('/:groupId', getGroup);
router.post('/:groupId/members', addMember);
router.delete('/:groupId/members/:userId', removeMember);

module.exports = router;
