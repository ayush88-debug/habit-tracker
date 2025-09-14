import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Import components
import UserCard from '../components/social/UserCard';
import ActivityItem from '../components/social/ActivityItem';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const Social = () => {
  const [activeTab, setActiveTab] = useState('feed');
  const [activityFeed, setActivityFeed] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState({
    feed: true,
    following: true,
    followers: true,
    search: false
  });
  const [error, setError] = useState({
    feed: null,
    following: null,
    followers: null,
    search: null
  });
  
  const { api } = useAuth();

  // Fetch activity feed
  useEffect(() => {
    const fetchActivityFeed = async () => {
      try {
        setLoading(prev => ({ ...prev, feed: true }));
        const res = await api.get('/users/activity');
        setActivityFeed(res.data);
        setError(prev => ({ ...prev, feed: null }));
      } catch (err) {
        console.error('Error fetching activity feed:', err);
        setError(prev => ({ 
          ...prev, 
          feed: 'Failed to load activity feed. Please try again.' 
        }));
      } finally {
        setLoading(prev => ({ ...prev, feed: false }));
      }
    };

    if (activeTab === 'feed') {
      fetchActivityFeed();
    }
  }, [api, activeTab]);

  // Fetch following list
  useEffect(() => {
    const fetchFollowing = async () => {
      try {
        setLoading(prev => ({ ...prev, following: true }));
        const res = await api.get('/users/following');
        setFollowing(res.data);
        setError(prev => ({ ...prev, following: null }));
      } catch (err) {
        console.error('Error fetching following list:', err);
        setError(prev => ({ 
          ...prev, 
          following: 'Failed to load following list. Please try again.' 
        }));
      } finally {
        setLoading(prev => ({ ...prev, following: false }));
      }
    };

    if (activeTab === 'following') {
      fetchFollowing();
    }
  }, [api, activeTab]);

  // Fetch followers list
  useEffect(() => {
    const fetchFollowers = async () => {
      try {
        setLoading(prev => ({ ...prev, followers: true }));
        const res = await api.get('/users/followers');
        setFollowers(res.data);
        setError(prev => ({ ...prev, followers: null }));
      } catch (err) {
        console.error('Error fetching followers list:', err);
        setError(prev => ({ 
          ...prev, 
          followers: 'Failed to load followers list. Please try again.' 
        }));
      } finally {
        setLoading(prev => ({ ...prev, followers: false }));
      }
    };

    if (activeTab === 'followers') {
      fetchFollowers();
    }
  }, [api, activeTab]);

  // Handle search
  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchTerm.trim()) return;
    
    try {
      setLoading(prev => ({ ...prev, search: true }));
      const res = await api.get(`/users/search?query=${searchTerm}`);
      setSearchResults(res.data);
      setError(prev => ({ ...prev, search: null }));
    } catch (err) {
      console.error('Error searching users:', err);
      setError(prev => ({ 
        ...prev, 
        search: 'Failed to search users. Please try again.' 
      }));
    } finally {
      setLoading(prev => ({ ...prev, search: false }));
    }
  };

  // Handle follow/unfollow user
  const handleFollowToggle = async (userId, isFollowing) => {
    try {
      if (isFollowing) {
        await api.post(`/users/${userId}/unfollow`);
      } else {
        await api.post(`/users/${userId}/follow`);
      }
      
      // Update search results
      setSearchResults(prev => 
        prev.map(user => 
          user._id === userId 
            ? { ...user, isFollowing: !isFollowing } 
            : user
        )
      );
      
      // Update following list
      if (isFollowing) {
        // If unfollowing, remove from following list
        setFollowing(prev => prev.filter(user => user._id !== userId));
      } else {
        // If following and user is in search results, add to following list
        const userToAdd = searchResults.find(user => user._id === userId);
        if (userToAdd && !following.some(user => user._id === userId)) {
          setFollowing(prev => [...prev, { ...userToAdd, isFollowing: true }]);
        }
      }
      
      // Update followers list - mark the correct following status
      setFollowers(prev => 
        prev.map(user => 
          user._id === userId 
            ? { ...user, isFollowing: !isFollowing } 
            : user
        )
      );
      
      // Refresh the appropriate lists if needed
      if (activeTab === 'following' && !isFollowing) {
        // We just followed someone, refresh following list
        const res = await api.get('/users/following');
        setFollowing(res.data);
      }
      
      if (activeTab === 'followers' && isFollowing) {
        // Status changed in followers tab, update UI
        const res = await api.get('/users/followers');
        setFollowers(res.data);
      }
      
    } catch (err) {
      console.error('Error following/unfollowing user:', err);
      alert('Failed to update follow status. Please try again.');
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Social</h1>
        <p className="text-gray-600">Connect with friends and stay motivated together</p>
      </div>
      
      {/* Search bar */}
      <div className="card p-4 mb-6">
        <form onSubmit={handleSearch} className="flex">
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search for users by username or email"
            className="input border-gray-300 flex-grow mr-2"
          />
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading.search}
          >
            {loading.search ? 'Searching...' : 'Search'}
          </button>
        </form>
        
        {error.search && (
          <div className="mt-2 text-red-600 text-sm">{error.search}</div>
        )}
        
        {searchResults.length > 0 && (
          <div className="mt-4">
            <h2 className="text-lg font-semibold mb-2">Search Results</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {searchResults.map(user => (
                <UserCard
                  key={user._id}
                  user={user}
                  onFollowToggle={handleFollowToggle}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex -mb-px">
          <button
            className={`py-4 px-6 font-medium text-sm ${
              activeTab === 'feed'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
            onClick={() => setActiveTab('feed')}
          >
            Activity Feed
          </button>
          <button
            className={`py-4 px-6 font-medium text-sm ${
              activeTab === 'following'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
            onClick={() => setActiveTab('following')}
          >
            Following
          </button>
          <button
            className={`py-4 px-6 font-medium text-sm ${
              activeTab === 'followers'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
            onClick={() => setActiveTab('followers')}
          >
            Followers
          </button>
        </nav>
      </div>
      
      {/* Tab content */}
      {activeTab === 'feed' && (
        <div>
          {loading.feed ? (
            <div className="text-center py-10">
              <LoadingSpinner size="lg" />
              <p className="mt-2 text-gray-600">Loading activity feed...</p>
            </div>
          ) : error.feed ? (
            <div className="bg-red-100 text-red-700 p-4 rounded-md">
              <p>{error.feed}</p>
              <button 
                onClick={() => setActiveTab('feed')} 
                className="text-red-700 font-medium underline mt-2"
              >
                Try again
              </button>
            </div>
          ) : activityFeed.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
              <p className="text-gray-600 mb-4">No activity yet from people you follow.</p>
              <button 
                onClick={() => setActiveTab('following')}
                className="text-blue-600 font-medium"
              >
                Find people to follow
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {activityFeed.map(activity => (
                <ActivityItem key={activity._id} activity={activity} />
              ))}
            </div>
          )}
        </div>
      )}
      
      {activeTab === 'following' && (
        <div>
          {loading.following ? (
            <div className="text-center py-10">
              <LoadingSpinner size="lg" />
              <p className="mt-2 text-gray-600">Loading following list...</p>
            </div>
          ) : error.following ? (
            <div className="bg-red-100 text-red-700 p-4 rounded-md">
              <p>{error.following}</p>
              <button 
                onClick={() => setActiveTab('following')} 
                className="text-red-700 font-medium underline mt-2"
              >
                Try again
              </button>
            </div>
          ) : following.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
              <p className="text-gray-600 mb-4">You're not following anyone yet.</p>
              <p className="text-gray-600">Use the search box above to find users to follow.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {following.map(user => (
                <UserCard
                  key={user._id}
                  user={user}
                  onFollowToggle={handleFollowToggle}
                  isFollowing={true}
                />
              ))}
            </div>
          )}
        </div>
      )}
      
      {activeTab === 'followers' && (
        <div>
          {loading.followers ? (
            <div className="text-center py-10">
              <LoadingSpinner size="lg" />
              <p className="mt-2 text-gray-600">Loading followers list...</p>
            </div>
          ) : error.followers ? (
            <div className="bg-red-100 text-red-700 p-4 rounded-md">
              <p>{error.followers}</p>
              <button 
                onClick={() => setActiveTab('followers')} 
                className="text-red-700 font-medium underline mt-2"
              >
                Try again
              </button>
            </div>
          ) : followers.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
              <p className="text-gray-600">You don't have any followers yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {followers.map(user => (
                <UserCard
                  key={user._id}
                  user={user}
                  onFollowToggle={handleFollowToggle}
                  isFollowing={following.some(u => u._id === user._id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Social;
