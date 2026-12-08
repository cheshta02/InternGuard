import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import RegisterForm from '../../../components/auth/RegisterForm';

const mocks = vi.hoisted(() => ({ register: vi.fn(), navigate: vi.fn() }));
vi.mock('../../../context/AuthContext', () => ({ useAuth: () => ({ register: mocks.register }) }));
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: () => mocks.navigate };
});

function renderRegister() { return render(<MemoryRouter><RegisterForm /></MemoryRouter>); }

beforeEach(() => vi.clearAllMocks());

describe('RegisterForm', () => {
  it('renders registration fields and three recovery question selectors', () => {
    renderRegister();
    expect(screen.getByRole('heading', { name: /create your internguard account/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
    expect(screen.getByLabelText('Contact Number')).toBeInTheDocument();
    expect(screen.getAllByLabelText(/Security Question/)).toHaveLength(3);
  });

  it('does not register when required data is invalid', async () => {
    const user = userEvent.setup();
    renderRegister();
    await user.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByText('Full name must contain at least 2 characters.')).toBeInTheDocument();
    expect(mocks.register).not.toHaveBeenCalled();
  });

  it('submits valid registration data, normalizes email and navigates home', async () => {
    mocks.register.mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText('Full Name'), ' Aarav Sharma ');
    await user.type(screen.getByLabelText('Email Address'), ' AARAV@EXAMPLE.COM ');
    await user.type(screen.getByLabelText('Contact Number'), '9876543210');
    await user.type(screen.getByLabelText('Set Password'), 'Strong@123');
    await user.type(screen.getByLabelText('Confirm Password'), 'Strong@123');

    const questions = [
      'What is your childhood nickname?',
      'What city were you born in?',
      "What's Your Dream Company?",
    ];
    for (let index = 0; index < 3; index += 1) {
      await user.selectOptions(screen.getByLabelText(`Security Question ${index + 1}`), questions[index]);
      await user.type(screen.getByLabelText('Answer', { selector: `input[name="securityQuestions.${index}.answer"]` }), `answer${index}`);
    }

    await user.click(screen.getByLabelText(/I agree to the Terms/));
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    await waitFor(() => expect(mocks.register).toHaveBeenCalledWith({
      fullName: 'Aarav Sharma',
      email: 'aarav@example.com',
      contact: '9876543210',
      password: 'Strong@123',
      plan: 'free',
      securityQuestions: questions.map((question, index) => ({ question, answer: `answer${index}` })),
    }));
    expect(mocks.navigate).toHaveBeenCalledWith('/');
  });

  it('shows duplicate-account error returned by AuthContext', async () => {
    mocks.register.mockRejectedValueOnce(new Error('An account with this email already exists.'));
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText('Full Name'), 'Aarav Sharma');
    await user.type(screen.getByLabelText('Email Address'), 'aarav@example.com');
    await user.type(screen.getByLabelText('Contact Number'), '9876543210');
    await user.type(screen.getByLabelText('Set Password'), 'Strong@123');
    await user.type(screen.getByLabelText('Confirm Password'), 'Strong@123');
    const questions = ['What is your childhood nickname?', 'What city were you born in?', "What's Your Dream Company?"];
    for (let index = 0; index < 3; index += 1) {
      await user.selectOptions(screen.getByLabelText(`Security Question ${index + 1}`), questions[index]);
      await user.type(
        screen.getByLabelText('Answer', {
          selector: `input[name="securityQuestions.${index}.answer"]`
        }),
        `answer${index}`
      );
    }
    await user.click(screen.getByLabelText(/I agree to the Terms/));
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('An account with this email already exists.');
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
