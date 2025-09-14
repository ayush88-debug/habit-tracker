const Habit = require('../models/Habit');
const HabitCompletion = require('../models/HabitCompletion');
const { validationResult } = require('express-validator');

// Get all habits for current user
exports.getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user.id }).sort({ createdAt: -1 });
    
    // Get today's date (start of day)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Find all completions for today
    const todayCompletions = await HabitCompletion.find({
      user: req.user.id,
      date: {
        $gte: today,
        $lt: tomorrow
      }
    });
    
    // Create a set of habit IDs completed today for quick lookup
    const completedHabitIds = new Set(
      todayCompletions.map(completion => completion.habit.toString())
    );
    
    // Add completedToday flag to each habit
    const habitsWithCompletionStatus = habits.map(habit => {
      const habitObj = habit.toObject();
      habitObj.completedToday = completedHabitIds.has(habit._id.toString());
      return habitObj;
    });
    
    res.json(habitsWithCompletionStatus);
  } catch (error) {
    console.error('Get habits error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get a single habit by ID
exports.getHabitById = async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);
    
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Check if habit belongs to user or is public
    if (habit.user.toString() !== req.user.id && !habit.isPublic) {
      return res.status(403).json({ message: 'Not authorized to view this habit' });
    }

    // Check if completed today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayCompletion = await HabitCompletion.findOne({
      habit: req.params.id,
      user: req.user.id,
      date: {
        $gte: today,
        $lt: tomorrow
      }
    });
    
    const habitObj = habit.toObject();
    habitObj.completedToday = !!todayCompletion;
    
    res.json(habitObj);
  } catch (error) {
    console.error('Get habit by ID error:', error.message);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Habit not found' });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new habit
exports.createHabit = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, description, frequency, category, isPublic } = req.body;

  try {
    // Check for duplicate habit name for this user
    const existingHabit = await Habit.findOne({ 
      user: req.user.id, 
      name: name 
    });
    
    if (existingHabit) {
      return res.status(400).json({ message: 'You already have a habit with this name' });
    }

    // Create new habit
    const newHabit = new Habit({
      user: req.user.id,
      name,
      description,
      frequency,
      category,
      isPublic: isPublic !== undefined ? isPublic : true
    });

    const habit = await newHabit.save();
    res.json(habit);
  } catch (error) {
    console.error('Create habit error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a habit
exports.updateHabit = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, description, frequency, category, isPublic } = req.body;

  try {
    let habit = await Habit.findById(req.params.id);
    
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Check if habit belongs to user
    if (habit.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this habit' });
    }

    // Check if new name would create a duplicate
    if (name && name !== habit.name) {
      const existingHabit = await Habit.findOne({ 
        user: req.user.id, 
        name: name,
        _id: { $ne: req.params.id }
      });
      
      if (existingHabit) {
        return res.status(400).json({ message: 'You already have a habit with this name' });
      }
    }

    // Update habit fields
    const habitFields = {};
    if (name) habitFields.name = name;
    if (description !== undefined) habitFields.description = description;
    if (frequency) habitFields.frequency = frequency;
    if (category) habitFields.category = category;
    if (isPublic !== undefined) habitFields.isPublic = isPublic;

    habit = await Habit.findByIdAndUpdate(
      req.params.id,
      { $set: habitFields },
      { new: true }
    );

    res.json(habit);
  } catch (error) {
    console.error('Update habit error:', error.message);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Habit not found' });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a habit
exports.deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);
    
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Check if habit belongs to user
    if (habit.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this habit' });
    }

    // Delete all associated completions
    await HabitCompletion.deleteMany({ habit: req.params.id });
    
    // Delete the habit
    await habit.deleteOne();

    res.json({ message: 'Habit deleted' });
  } catch (error) {
    console.error('Delete habit error:', error.message);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Habit not found' });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};

// Track habit completion
exports.trackHabit = async (req, res) => {
  try {
    // Make notes optional by using destructuring with default empty object
    const { notes } = req.body || {};
    
    // Find habit
    const habit = await Habit.findById(req.params.id);
    
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Check if habit belongs to user
    if (habit.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to track this habit' });
    }

    // Get the date for today in user's timezone
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Check if already completed today
    const existingCompletion = await HabitCompletion.findOne({
      habit: req.params.id,
      user: req.user.id,
      date: {
        $gte: today,
        $lt: tomorrow
      }
    });

    if (existingCompletion) {
      return res.status(400).json({ message: 'Habit already marked as completed today' });
    }

    // Create new completion
    const newCompletion = new HabitCompletion({
      habit: req.params.id,
      user: req.user.id,
      notes
    });

    await newCompletion.save();

    // Update habit streak and completion rate
    const allCompletions = await HabitCompletion.find({ 
      habit: req.params.id,
      user: req.user.id
    }).sort({ date: -1 });

    // Calculate streak
    let streak = 1;
    const dayInMillis = 24 * 60 * 60 * 1000;
    
    for (let i = 0; i < allCompletions.length - 1; i++) {
      const currentDate = new Date(allCompletions[i].date);
      const prevDate = new Date(allCompletions[i + 1].date);
      
      // Check if dates are consecutive (accounting for daily/weekly frequency)
      const daysDifference = Math.round((currentDate - prevDate) / dayInMillis);
      
      if ((habit.frequency === 'daily' && daysDifference === 1) || 
          (habit.frequency === 'weekly' && daysDifference <= 7 && daysDifference > 0)) {
        streak++;
      } else {
        break;
      }
    }

    // Calculate completion rate
    const startDate = habit.startDate || habit.createdAt || new Date();
    const daysSinceStart = Math.max(1, Math.ceil((today - startDate) / dayInMillis));
    const totalExpectedDays = habit.frequency === 'daily' 
      ? daysSinceStart 
      : Math.ceil(daysSinceStart / 7);
    
    const completionRate = totalExpectedDays > 0 
      ? (allCompletions.length / totalExpectedDays) * 100 
      : 100;

    // Update habit
    await Habit.findByIdAndUpdate(req.params.id, {
      streak,
      completionRate: Math.round(completionRate)
    });

    // Return updated habit with new completion
    const updatedHabit = await Habit.findById(req.params.id);
    
    // Add completedToday flag
    const habitObj = updatedHabit.toObject();
    habitObj.completedToday = true;
    
    res.json({
      habit: habitObj,
      completion: newCompletion
    });
  } catch (error) {
    console.error('Track habit error:', error.message);
    console.error('Error details:', error.stack);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Habit not found' });
    }
    
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

// Get habit completions
exports.getHabitCompletions = async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);
    
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found' });
    }

    // Check if habit belongs to user or is public
    if (habit.user.toString() !== req.user.id && !habit.isPublic) {
      return res.status(403).json({ message: 'Not authorized to view this habit' });
    }

    const completions = await HabitCompletion.find({ 
      habit: req.params.id 
    }).sort({ date: -1 });

    res.json(completions);
  } catch (error) {
    console.error('Get completions error:', error.message);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Habit not found' });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};
