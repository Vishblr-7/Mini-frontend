import React from 'react';
import { ClerkProvider } from '@clerk/clerk-react';

interface Props {
  children: React.ReactNode;
}

// Read publishable key from environment variable
const publishableKey = (import.meta as any).env?.VITE_CLERK_PUBLISHABLE_KEY || process.env.VITE_CLERK_PUBLISHABLE_KEY || '';

export const AppClerkProvider: React.FC<Props> = ({ children }) => {
  return (
    <ClerkProvider publishableKey={publishableKey}>
      {children}
    </ClerkProvider>
  );
};

export default AppClerkProvider;