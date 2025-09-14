const User = require('../models/User');
const Habit = require('../models/Habit');
const HabitCompletion = require('../models/HabitCompletion');

// Search for users
exports.searchUsers = async (req, res) => {
  try {
    const searchTerm = req.query.query;
    if (!searchTerm) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    // Search for users by username or email, excluding the current user
    const users = await User.find({
      $and: [
        { _id: { $ne: req.user.id } },
        {
          $or: [
            { username: { $regex: searchTerm, $options: 'i' } },
            { email: { $regex: searchTerm, $options: 'i' } }
          ]
        }
      ]
    }).select('-password');

    res.json(users);
  } catch (error) {
    console.error('Search users error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Follow a user
exports.followUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const userToFollow = await User.findById(req.params.id);
    if (!userToFollow) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already following
    const currentUser = await User.findById(req.user.id);
    if (currentUser.following.includes(req.params.id)) {
      return res.status(400).json({ message: 'You are already following this user' });
    }

    // Add to following list
    await User.findByIdAndUpdate(req.user.id, {
      $push: { following: req.params.id }
    });

    // Add to followers list of the other user
    await User.findByIdAndUpdate(req.params.id, {
      $push: { followers: req.user.id }
    });

    // Return the updated relationship status
    res.json({ 
      message: 'User followed successfully',
      isFollowing: true
    });
  } catch (error) {
    console.error('Follow user error:', error.message);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};

// Unfollow a user
exports.unfollowUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'You cannot unfollow yourself' });
    }

    const userToUnfollow = await User.findById(req.params.id);
    if (!userToUnfollow) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if actually following
    const currentUser = await User.findById(req.user.id);
    if (!currentUser.following.includes(req.params.id)) {
      return res.status(400).json({ message: 'You are not following this user' });
    }

    // Remove from following list
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { following: req.params.id }
    });

    // Remove from followers list of the other user
    await User.findByIdAndUpdate(req.params.id, {
      $pull: { followers: req.user.id }
    });

    // Return updated relationship status
    res.json({ 
      message: 'User unfollowed successfully',
      isFollowing: false
    });
  } catch (error) {
    console.error('Unfollow user error:', error.message);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};

// Get followed users
exports.getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('following', '-password');
    
    res.json(user.following);
  } catch (error) {
    console.error('Get following error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get followers
exports.getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('followers', '-password');
    
    res.json(user.followers);
  } catch (error) {
    console.error('Get followers error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get friend activity feed
exports.getFriendActivity = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Get recent habit completions from followed users
    const completions = await HabitCompletion.find({
      user: { $in: user.following }
    })
    .sort({ createdAt: -1 })
    .limit(20)
    .populate({
      path: 'habit',
      select: 'name category frequency streak isPublic',
      match: { isPublic: true }
    })
    .populate({
      path: 'user',
      select: 'username profilePicture'
    });

    // Filter out completions where habit is null (private habits)
    const filteredCompletions = completions.filter(completion => completion.habit !== null);

    res.json(filteredCompletions);
  } catch (error) {
    console.error('Get friend activity error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user profile
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if current user is following this user
    const currentUser = await User.findById(req.user.id);
    const isFollowing = currentUser.following.includes(req.params.id);

    // Get public habits of the user
    const habits = await Habit.find({ 
      user: req.params.id,
      isPublic: true
    });

    res.json({
      user,
      isFollowing,
      habits
    });
  } catch (error) {
    console.error('Get user profile error:', error.message);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(500).json({ message: 'Server error' });
  }
};
