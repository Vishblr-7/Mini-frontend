import React from 'react';
import { useClerk } from '@clerk/clerk-react';
import { Button } from '../components/Button';

export const LoginButton: React.FC = () => {
  const clerk = useClerk();
  return (
    <Button variant="primary" onClick={() => clerk.openSignIn()}>
      Sign in
    </Button>
  );
};

export default LoginButton;