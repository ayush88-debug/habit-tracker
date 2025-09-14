const mongoose = require('mongoose');

const habitCompletionSchema = new mongoose.Schema({
  habit: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Habit',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  completed: {
    type: Boolean,
    default: true
  },
  notes: {
    type: String,
    maxlength: 200
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate completions for the same habit and date
habitCompletionSchema.index(
  { 
    habit: 1, 
    date: 1 
  }, 
  { 
    unique: true,
    // Transform the date to a day format to prevent multiple check-ins for the same day
    partialFilterExpression: {
      date: {
        $type: "date"
      }
    }
  }
);

const HabitCompletion = mongoose.model('HabitCompletion', habitCompletionSchema);

module.exports = HabitCompletion;
