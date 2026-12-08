import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginForm from '../../../components/auth/LoginForm';

const mocks = vi.hoisted(() => ({ login: vi.fn(), resetPassword: vi.fn(), navigate: vi.fn() }));
vi.mock('../../../context/AuthContext', () => ({ useAuth: () => ({ login: mocks.login, resetPassword: mocks.resetPassword }) }));
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: () => mocks.navigate };
});

function renderLogin() { return render(<MemoryRouter><LoginForm /></MemoryRouter>); }

beforeEach(() => { vi.clearAllMocks(); });

describe('LoginForm', () => {
  it('renders the login fields and forgot-password link', () => {
    renderLogin();
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Forgot Password?' })).toBeInTheDocument();
  });

  it('shows validation errors and does not call login for invalid fields', async () => {
    const user = userEvent.setup();
    renderLogin();
    await user.click(screen.getByRole('button', { name: 'Login' }));
    expect(await screen.findByText('Please enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your password.')).toBeInTheDocument();
    expect(mocks.login).not.toHaveBeenCalled();
  });

  it('submits normalized email and navigates home after successful login', async () => {
    mocks.login.mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    renderLogin();
    await user.type(screen.getByLabelText('Email Address'), ' USER@EXAMPLE.COM ');
    await user.type(screen.getByLabelText('Password'), 'Strong@123');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => expect(mocks.login).toHaveBeenCalledWith({ email: 'user@example.com', password: 'Strong@123' }));
    expect(mocks.navigate).toHaveBeenCalledWith('/');
  });

  it('displays authentication error returned by AuthContext', async () => {
    mocks.login.mockRejectedValueOnce(new Error('Invalid email or password.'));
    const user = userEvent.setup();
    renderLogin();
    await user.type(screen.getByLabelText('Email Address'), 'user@example.com');
    await user.type(screen.getByLabelText('Password'), 'Wrong@123');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it('switches to account recovery when Forgot Password is clicked', async () => {
    const user = userEvent.setup();
    renderLogin();
    await user.click(screen.getByRole('button', { name: 'Forgot Password?' }));
    expect(screen.getByRole('heading', { name: 'Recover your account' })).toBeInTheDocument();
    expect(screen.getByLabelText('Registered Email')).toBeInTheDocument();
  });
});
