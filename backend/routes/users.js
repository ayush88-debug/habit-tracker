const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');


router.get('/search', auth, userController.searchUsers);


router.post('/:id/follow', auth, userController.followUser);


router.post('/:id/unfollow', auth, userController.unfollowUser);


router.get('/following', auth, userController.getFollowing);


router.get('/followers', auth, userController.getFollowers);


router.get('/activity', auth, userController.getFriendActivity);


router.get('/:id', auth, userController.getUserProfile);

module.exports = router;
