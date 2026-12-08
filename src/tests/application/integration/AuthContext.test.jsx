import React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../../../context/AuthContext';

function AuthTestPanel() {
  const { user, register, login, resetPassword, logout, updateProfilePicture } = useAuth();

  const [error, setError] = React.useState('');
  const run = async (callback) => {
    setError('');
    try { await callback(); } catch (err) { setError(err.message); }
  };

  return (
    <div>
      <output data-testid="current-user">{user ? user.email : 'signed-out'}</output>
      {error && <p role="alert">{error}</p>}
      <button onClick={() => run(() => register({ fullName: 'Aarav Sharma', email: 'aarav@example.com', password: 'Old@12345', securityQuestions: [{ question: 'City?', answer: 'Delhi' }] }))}>Register</button>
      <button onClick={() => run(() => login({ email: 'aarav@example.com', password: 'Old@12345' }))}>Login valid</button>
      <button onClick={() => run(() => login({ email: 'aarav@example.com', password: 'wrong' }))}>Login invalid</button>
      <button onClick={() => run(() => resetPassword({ email: 'aarav@example.com', question: 'City?', answer: ' delhi ', newPassword: 'New@12345' }))}>Reset password</button>
      <button onClick={() => updateProfilePicture('data:image/png;base64,abc')}>Update picture</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

function renderAuth() {
  return render(<AuthProvider><AuthTestPanel /></AuthProvider>);
}

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); localStorage.clear(); });

describe('AuthContext', () => {
  it('starts signed out when no user is stored', () => {
    renderAuth();
    expect(screen.getByTestId('current-user')).toHaveTextContent('signed-out');
  });

  it('registers a user and stores both the user list and current user', async () => {
    const user = userEvent.setup();
    renderAuth();
    await user.click(screen.getByRole('button', { name: 'Register' }));

    expect(screen.getByTestId('current-user')).toHaveTextContent('aarav@example.com');
    expect(JSON.parse(localStorage.getItem('internGuardUsers'))).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem('internGuardUser')).fullName).toBe('Aarav Sharma');
  });

  it('prevents registering an email that already exists', async () => {
    localStorage.setItem('internGuardUsers', JSON.stringify([{ email: 'aarav@example.com' }]));
    const user = userEvent.setup();
    renderAuth();

    await user.click(screen.getByRole('button', { name: 'Register' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('An account with this email already exists.');
    expect(JSON.parse(localStorage.getItem('internGuardUsers'))).toHaveLength(1);
  });

  it('logs in using matching stored credentials', async () => {
    localStorage.setItem('internGuardUsers', JSON.stringify([{ email: 'aarav@example.com', password: 'Old@12345' }]));
    const user = userEvent.setup();
    renderAuth();
    await user.click(screen.getByRole('button', { name: 'Login valid' }));

    expect(screen.getByTestId('current-user')).toHaveTextContent('aarav@example.com');
    expect(localStorage.getItem('internGuardUser')).not.toBeNull();
  });

  it('rejects incorrect login credentials', async () => {
    localStorage.setItem('internGuardUsers', JSON.stringify([{ email: 'aarav@example.com', password: 'Old@12345' }]));
    const user = userEvent.setup();
    renderAuth();

    await user.click(screen.getByRole('button', { name: 'Login invalid' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
    expect(screen.getByTestId('current-user')).toHaveTextContent('signed-out');
  });

  it('resets password after matching the security question and answer', async () => {
    localStorage.setItem('internGuardUsers', JSON.stringify([{ email: 'aarav@example.com', password: 'Old@12345', securityQuestions: [{ question: 'City?', answer: 'Delhi' }] }]));
    const user = userEvent.setup();
    renderAuth();
    await user.click(screen.getByRole('button', { name: 'Reset password' }));

    expect(JSON.parse(localStorage.getItem('internGuardUsers'))[0].password).toBe('New@12345');
  });

  it('updates the profile picture in the current-user storage', async () => {
    localStorage.setItem('internGuardUser', JSON.stringify({ email: 'aarav@example.com' }));
    const user = userEvent.setup();
    renderAuth();
    await user.click(screen.getByRole('button', { name: 'Update picture' }));

    expect(JSON.parse(localStorage.getItem('internGuardUser')).profilePicture).toBe('data:image/png;base64,abc');
  });

  it('logs out and removes the current user from storage', async () => {
    localStorage.setItem('internGuardUser', JSON.stringify({ email: 'aarav@example.com' }));
    const user = userEvent.setup();
    renderAuth();
    await user.click(screen.getByRole('button', { name: 'Logout' }));

    expect(screen.getByTestId('current-user')).toHaveTextContent('signed-out');
    expect(localStorage.getItem('internGuardUser')).toBeNull();
  });

  it('restores the signed-in user from localStorage on initial render', () => {
    localStorage.setItem('internGuardUser', JSON.stringify({ email: 'saved@example.com' }));
    renderAuth();
    expect(screen.getByTestId('current-user')).toHaveTextContent('saved@example.com');
  });
});
