import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JobCard from '../../../components/opportunity/JobCard';

const job = {
  id: 'job-1', title: 'React Developer Intern', company: 'Example Tech', source: 'Adzuna',
  location: 'Delhi', stipend: '₹15,000/month', workMode: 'Remote', category: 'IT',
  description: 'Build and maintain React applications for the product team.',
};

describe('JobCard', () => {
  it('renders job title, company, location, stipend and work mode', () => {
    render(<JobCard job={job} onViewDetails={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'React Developer Intern' })).toBeInTheDocument();
    expect(screen.getByText('Example Tech')).toBeInTheDocument();
    expect(screen.getByText(/Delhi/)).toBeInTheDocument();
    expect(screen.getByText(/₹15,000\/month/)).toBeInTheDocument();
    expect(screen.getByText(/Remote/)).toBeInTheDocument();
    expect(screen.getByText('✓ Source Verified')).toBeInTheDocument();
  });

  it('passes the selected job to the details callback', async () => {
    const onViewDetails = vi.fn();
    const user = userEvent.setup();
    render(<JobCard job={job} onViewDetails={onViewDetails} />);
    await user.click(screen.getByRole('button', { name: 'View Details' }));
    expect(onViewDetails).toHaveBeenCalledWith(job);
  });

  it('truncates descriptions longer than 180 characters', () => {
    const longJob = { ...job, description: 'A'.repeat(220) };
    render(<JobCard job={longJob} onViewDetails={vi.fn()} />);
    expect(screen.getByText(`${'A'.repeat(180)}...`)).toBeInTheDocument();
  });
});
