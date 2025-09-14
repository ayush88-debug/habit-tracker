import React from 'react';
import { Link } from 'react-router-dom';

const ActivityItem = ({ activity }) => {
  // Format the date to be more readable
  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Map activity type to appropriate icon and message
  const getActivityDetails = () => {
    const { type, user, habit } = activity;
    
    switch (type) {
      case 'completion':
        return {
          icon: <CheckIcon className="w-5 h-5 text-green-500" />,
          message: (
            <span>
              <Link to={`/users/${user._id}`} className="font-medium hover:underline">
                {user.username}
              </Link>{' '}
              completed{' '}
              <span className="font-medium">{habit.name}</span>
            </span>
          )
        };
      case 'streak':
        return {
          icon: <FireIcon className="w-5 h-5 text-orange-500" />,
          message: (
            <span>
              <Link to={`/users/${user._id}`} className="font-medium hover:underline">
                {user.username}
              </Link>{' '}
              reached a {activity.streakCount} day streak on{' '}
              <span className="font-medium">{habit.name}</span>
            </span>
          )
        };
      case 'new_habit':
        return {
          icon: <PlusIcon className="w-5 h-5 text-blue-500" />,
          message: (
            <span>
              <Link to={`/users/${user._id}`} className="font-medium hover:underline">
                {user.username}
              </Link>{' '}
              created a new habit:{' '}
              <span className="font-medium">{habit.name}</span>
            </span>
          )
        };
      default:
        return {
          icon: <ActivityIcon className="w-5 h-5 text-gray-500" />,
          message: <span>Unknown activity</span>
        };
    }
  };

  const { icon, message } = getActivityDetails();

  return (
    <div className="card p-4 mb-3">
      <div className="flex">
        <div className="mr-3 mt-1">{icon}</div>
        <div className="flex-grow">
          <div className="text-gray-800">{message}</div>
          <div className="text-xs text-gray-500 mt-1">
            {formatDate(activity.date)}
          </div>
        </div>
      </div>
    </div>
  );
};

// Icon components
const CheckIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
  </svg>
);

const FireIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
  </svg>
);

const PlusIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
  </svg>
);

const ActivityIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
  </svg>
);

export default ActivityItem;
