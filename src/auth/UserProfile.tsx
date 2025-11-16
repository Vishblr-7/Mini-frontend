import React from 'react';
import { UserButton, useUser } from '@clerk/clerk-react';

export const UserProfile: React.FC = () => {
  const { user } = useUser() as any;

  if (!user) return null;

  return (
    <div className="flex items-center gap-3">
      <UserButton afterSignOutUrl="/" />
      <div className="text-sm">
        <div className="font-medium">{user.fullName || user.firstName}</div>
        <div className="text-xs text-neutral-500">{user.primaryEmailAddress?.emailAddress}</div>
      </div>
    </div>
  );
};

export default UserProfile;