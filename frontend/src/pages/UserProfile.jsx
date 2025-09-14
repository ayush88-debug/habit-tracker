import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Import components
import HabitCard from '../components/habits/HabitCard';
import ProfileAvatar from '../components/ui/ProfileAvatar';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const UserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const { id } = useParams();
  const { api, user: currentUser } = useAuth();

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/users/${id}`);
        setProfile(res.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching user profile:', err);
        setError('Failed to load user profile. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [api, id]);

  // Handle follow/unfollow
  const handleFollowToggle = async () => {
    try {
      setFollowLoading(true);
      if (profile.isFollowing) {
        await api.post(`/users/${id}/unfollow`);
      } else {
        await api.post(`/users/${id}/follow`);
      }
      
      // Update profile
      setProfile({
        ...profile,
        isFollowing: !profile.isFollowing,
        user: {
          ...profile.user,
          followers: profile.isFollowing 
            ? profile.user.followers.filter(followerId => followerId !== currentUser._id)
            : [...profile.user.followers, currentUser._id]
        }
      });
    } catch (err) {
      console.error('Error following/unfollowing user:', err);
      alert('Failed to update follow status. Please try again.');
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-10">
        <LoadingSpinner size="lg" />
        <p className="mt-2 text-gray-600">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 text-red-700 p-4 rounded-md">
        <p>{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="text-red-700 font-medium underline mt-2"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const { user, habits, isFollowing } = profile;
  const isCurrentUser = currentUser?._id === user._id;

  return (
    <div>
      {/* Profile header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col md:flex-row items-center md:items-start">
          <ProfileAvatar username={user.username} size="lg" className="mb-4 md:mb-0 md:mr-6" />
          
          <div className="flex-grow text-center md:text-left">
            <h1 className="text-2xl font-bold mb-1">{user.username}</h1>
            <p className="text-gray-600 mb-3">Joined {new Date(user.createdAt).toLocaleDateString()}</p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600">Followers</p>
                <p className="font-bold">{user.followers?.length || 0}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Following</p>
                <p className="font-bold">{user.following?.length || 0}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Public Habits</p>
                <p className="font-bold">{habits.length}</p>
              </div>
            </div>
            
            {!isCurrentUser && (
              <button
                onClick={handleFollowToggle}
                disabled={followLoading}
                className={`px-4 py-2 rounded-md font-medium ${
                  followLoading
                    ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                    : isFollowing
                      ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {followLoading ? 'Loading...' : isFollowing ? 'Unfollow' : 'Follow'}
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Habits section */}
      <div>
        <h2 className="text-xl font-bold mb-4">
          {isCurrentUser ? 'Your Public Habits' : `${user.username}'s Public Habits`}
        </h2>
        
        {habits.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-lg">
            <p className="text-gray-600">
              {isCurrentUser 
                ? "You don't have any public habits yet." 
                : `${user.username} doesn't have any public habits yet.`
              }
            </p>
            {isCurrentUser && (
              <div className="mt-4">
                <Link to="/habits/create" className="btn btn-primary">
                  Create a habit
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {habits.map(habit => (
              <HabitCard 
                key={habit._id} 
                habit={habit}
                onUpdate={() => {}}
                onDelete={() => {}}
                readOnly={!isCurrentUser}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
