const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const habitController = require('../controllers/habitController');
const auth = require('../middleware/auth');

router.get('/', auth, habitController.getHabits);
router.get('/:id', auth, habitController.getHabitById);
router.post(
  '/',
  [
    auth,
    [
      check('name', 'Name is required').not().isEmpty(),
      check('name', 'Name must be less than 100 characters').isLength({ max: 100 }),
      check('frequency', 'Frequency must be either daily or weekly').optional().isIn(['daily', 'weekly']),
      check('category', 'Category must be valid').optional().isIn(['health', 'productivity', 'personal', 'learning', 'other'])
    ]
  ],
  habitController.createHabit
);
router.put(
  '/:id',
  [
    auth,
    [
      check('name', 'Name must be less than 100 characters').optional().isLength({ max: 100 }),
      check('frequency', 'Frequency must be either daily or weekly').optional().isIn(['daily', 'weekly']),
      check('category', 'Category must be valid').optional().isIn(['health', 'productivity', 'personal', 'learning', 'other'])
    ]
  ],
  habitController.updateHabit
);

router.delete('/:id', auth, habitController.deleteHabit);

router.post('/:id/track', auth, habitController.trackHabit);

router.get('/:id/completions', auth, habitController.getHabitCompletions);

module.exports = router;
