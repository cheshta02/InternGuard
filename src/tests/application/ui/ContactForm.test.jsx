import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import emailjs from '@emailjs/browser';
import Contact from '../../../components/contactUs/Contact';


vi.mock('@emailjs/browser', () => ({
  default: {
    send: vi.fn(),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  vi.spyOn(console, 'log').mockImplementation(() => {});

  emailjs.send.mockResolvedValue({
    status: 200,
    text: 'OK',
  });
});

describe('Contact form', () => {

  it('renders contact form fields', () => {
    render(<Contact />);
    expect(screen.getByRole('heading', { name: "We're Here to Help" })).toBeInTheDocument();
    expect(screen.getByLabelText('Your Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
    expect(screen.getByLabelText('What Can We Help With?')).toBeInTheDocument();
    expect(screen.getByLabelText('Your Message')).toBeInTheDocument();
  });

  it('shows validation errors and does not show success for empty form', async () => {
    const user = userEvent.setup();
    render(<Contact />);

    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(await screen.findByText('Name must contain at least 2 characters.')).toBeInTheDocument();
    expect(screen.getByText('Please select a topic.')).toBeInTheDocument();
    expect(emailjs.send).not.toHaveBeenCalled();
    expect(window.alert).not.toHaveBeenCalled();
  });

  it('accepts valid data, shows success alert and resets the form', async () => {
    const user = userEvent.setup();
    render(<Contact />);

    await user.type(screen.getByLabelText('Your Name'), 'Aarav Sharma');
    await user.type(screen.getByLabelText('Email Address'), 'aarav@example.com');
    await user.selectOptions(screen.getByLabelText('What Can We Help With?'), 'feedback');
    await user.type(screen.getByLabelText('Your Message'), 'I would like to share feedback about InternGuard.');
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(emailjs.send).toHaveBeenCalledTimes(1);
    expect(window.alert).toHaveBeenCalledWith('Your message has been sent successfully! Please check your email.');
    expect(screen.getByLabelText('Your Name')).toHaveValue('');
    expect(screen.getByLabelText('Email Address')).toHaveValue('');
    expect(screen.getByLabelText('What Can We Help With?')).toHaveValue('');
    expect(screen.getByLabelText('Your Message')).toHaveValue('');
  });

  it('shows error alert when email sending fails', async () => {
    emailjs.send.mockRejectedValueOnce(new Error('Network error'));

    const user = userEvent.setup();
    render(<Contact />);

    await user.type(screen.getByLabelText('Your Name'), 'Aarav Sharma');
    await user.type(screen.getByLabelText('Email Address'),'aarav@example.com');
    await user.selectOptions(screen.getByLabelText('What Can We Help With?'),'feedback');
    await user.type(screen.getByLabelText('Your Message'), 'I would like to share feedback about InternGuard.');
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(await screen.findByRole('button', {
      name: 'Send Message'
    })).toBeEnabled();

    expect(window.alert).toHaveBeenCalledWith('Unable to send your message. Please try again later.');
    expect(screen.getByLabelText('Your Name')).toHaveValue('Aarav Sharma');
    expect(emailjs.send).toHaveBeenCalledTimes(1);
  });

});
