import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AuthProvider } from '../../../context/AuthContext';
import { MemoryRouter } from 'react-router-dom';
import Profile from '../../../pages/Profile';

beforeEach(() => {
  localStorage.clear();

  localStorage.setItem(
    'internGuardUser',
    JSON.stringify({
      fullName: 'Aarav Sharma',
      email: 'aarav@example.com',
      contact: '9876543210',
      plan: 'guard-monthly'
    })
  );
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('Profile page', () => {

  it('renders the signed-in user profile and premium plan', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <Profile />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Aarav Sharma' })).toBeInTheDocument();
    expect(screen.getByText(/Current Plan:\s*Guard\+ Monthly/)).toBeInTheDocument();
    expect(screen.getByText('Guard+ Premium')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Scan History' })).toBeInTheDocument();
  });

  it('uses fallback profile name and free plan when user fields are missing', () => {

    localStorage.setItem(
      'internGuardUser',
      JSON.stringify({ email: 'user@example.com' })
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <Profile />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'User' })).toBeInTheDocument();
    expect(screen.getByText(/Current Plan:\s*Free/)).toBeInTheDocument();
    expect(screen.queryByText('Guard+ Premium')).not.toBeInTheDocument();
  });
});
