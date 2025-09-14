import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const HabitCard = ({ habit, onUpdate, onDelete }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { api } = useAuth();

  const getCategoryColor = (category) => {
    const colors = {
      health: 'bg-green-100 text-green-800',
      productivity: 'bg-blue-100 text-blue-800',
      learning: 'bg-purple-100 text-purple-800',
      personal: 'bg-yellow-100 text-yellow-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[category] || colors.other;
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleCheckIn = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.post(`/habits/${habit._id}/track`, {});
      onUpdate(res.data.habit);
    } catch (err) {
      console.error('Error tracking habit:', err);
      setError(err.response?.data?.message || 'Failed to check in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this habit? This action cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      await api.delete(`/habits/${habit._id}`);
      onDelete(habit._id);
    } catch (err) {
      console.error('Error deleting habit:', err);
      setError(err.response?.data?.message || 'Failed to delete habit. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-bold">{habit.name}</h3>
          <div className="flex">
            <Link 
              to={`/habits/edit/${habit._id}`} 
              className="text-gray-500 hover:text-blue-600 mr-2"
              title="Edit"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </Link>
            <button 
              onClick={handleDelete} 
              className="text-gray-500 hover:text-red-600"
              disabled={loading}
              title="Delete"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
        
        {habit.description && (
          <p className="text-gray-600 mb-3">{habit.description}</p>
        )}
        
        <div className="flex flex-wrap gap-2 mb-3">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(habit.category)}`}>
            {habit.category.charAt(0).toUpperCase() + habit.category.slice(1)}
          </span>
          <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-medium">
            {habit.frequency === 'daily' ? 'Daily' : 'Weekly'}
          </span>
          {!habit.isPublic && (
            <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-medium">
              Private
            </span>
          )}
        </div>
        
        <div className="flex justify-between items-center mb-3">
          <div>
            <p className="text-sm text-gray-600">Started on</p>
            <p className="font-medium">{formatDate(habit.startDate)}</p>
          </div>
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-500 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
            </svg>
            <span className="font-bold">{habit.streak}</span>
            <span className="text-sm text-gray-600 ml-1">day streak</span>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-3">
          <div 
            className="bg-blue-600 h-2.5 rounded-full" 
            style={{ width: `${habit.completionRate}%` }}
            title={`${habit.completionRate}% completion rate`}
          ></div>
        </div>
        
        {error && (
          <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">
            {error}
          </div>
        )}
      </div>
      
      <button
        onClick={handleCheckIn}
        disabled={loading || habit.completedToday}
        className={`w-full py-3 font-medium ${
          habit.completedToday
            ? 'bg-green-500 text-white cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {loading ? (
          'Processing...'
        ) : habit.completedToday ? (
          <span className="flex items-center justify-center">
            Completed Today
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </span>
        ) : (
          'Check In'
        )}
      </button>
    </div>
  );
};

export default HabitCard;
