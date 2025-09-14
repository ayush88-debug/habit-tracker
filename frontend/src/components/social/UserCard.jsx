import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ProfileAvatar from '../ui/ProfileAvatar';

const UserCard = ({ user, isFollowing, onFollowToggle }) => {
  const [loading, setLoading] = useState(false);
  const { user: currentUser } = useAuth();
  const isCurrentUser = currentUser?._id === user._id;

  const handleFollowClick = async () => {
    setLoading(true);
    try {
      await onFollowToggle(user._id, isFollowing);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-4 flex items-center justify-between">
      <div className="flex items-center">
        <ProfileAvatar username={user.username} size="md" className="mr-4" />
        <div>
          <Link 
            to={`/users/${user._id}`} 
            className="font-medium text-lg hover:underline"
          >
            {user.username}
          </Link>
          {user.habitCount !== undefined && (
            <p className="text-sm text-gray-600">
              {user.habitCount} Public Habits
            </p>
          )}
        </div>
      </div>
      
      {!isCurrentUser && (
        <button
          onClick={handleFollowClick}
          disabled={loading}
          className={`px-3 py-1 rounded-md text-sm font-medium ${
            loading 
              ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
              : isFollowing
                ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {loading ? 'Loading...' : isFollowing ? 'Unfollow' : 'Follow'}
        </button>
      )}
    </div>
  );
};

export default UserCard;
