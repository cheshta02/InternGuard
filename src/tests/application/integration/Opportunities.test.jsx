import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';

import Opportunities from '../../../pages/opportunity';
import opportunityReducer from '../../../redux/opportunitySlice';

const mocks = vi.hoisted(() => ({
  fetchJobs: vi.fn(),
  user: { plan: 'guard-monthly' },
}));

vi.mock('../../../services/jobApi', () => ({
  fetchJobs: mocks.fetchJobs,
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mocks.user,
    toggleSavedOpportunity: vi.fn(),
  }),
}));

vi.mock('../../../components/analyze/MainSection', () => ({
  default: () => <h1>Internship Opportunities</h1>,
}));

vi.mock('../../../components/opportunity/UpgradePrompt', () => ({
  default: () => <p>Upgrade to access opportunities</p>,
}));

const jobs = [
  {
    id: '1',
    title: 'React Developer Intern',
    company: 'Alpha Tech',
    location: 'Delhi',
    stipend: '₹20,000/month',
    salaryMin: 20000,
    description: 'React frontend work',
    workMode: 'Remote',
    category: 'IT',
    postedDate: '2026-08-02',
    source: 'Adzuna',
  },
  {
    id: '2',
    title: 'Java Intern',
    company: 'Beta Labs',
    location: 'Mumbai',
    stipend: '₹10,000/month',
    salaryMin: 10000,
    description: 'Java backend work',
    workMode: 'On-site',
    category: 'Software',
    postedDate: '2026-08-01',
    source: 'Adzuna',
  },
];

function createTestStore() {
  return configureStore({
    reducer: {
      opportunities: opportunityReducer,
    },
  });
}

function renderOpportunities() {
  const store = createTestStore();

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Opportunities />
      </MemoryRouter>
    </Provider>
  );
}

beforeEach(() => {
  vi.clearAllMocks();

  mocks.user = { plan: 'guard-monthly' };

  mocks.fetchJobs.mockResolvedValue({
    jobs, total: 2,
  });
});

afterEach(() => {
  cleanup();
});

describe('Opportunities page', () => {

  it('shows upgrade prompt for a free user and does not request jobs', () => {
    mocks.user = { plan: 'free' };
    renderOpportunities();
    expect(screen.getByText('Upgrade to access opportunities')).toBeInTheDocument();
    expect(mocks.fetchJobs).not.toHaveBeenCalled();
  });


  it('loads and displays opportunities for a premium user', async () => {
    renderOpportunities();

    expect(await screen.findByText('React Developer Intern')).toBeInTheDocument();
    expect(screen.getByText('Java Intern')).toBeInTheDocument();

    expect(
      screen.getByText((content, element) =>
        element.tagName === 'P' &&
        element.textContent.trim() === 'Showing 2 opportunities'
      )
    ).toBeInTheDocument();

    expect(mocks.fetchJobs).toHaveBeenCalledWith({
      keyword: 'internship',
      location: 'India',
    });
  });

  it('filters displayed jobs by work mode', async () => {
    const user = userEvent.setup();
    renderOpportunities();

    await screen.findByText('React Developer Intern');
    await user.selectOptions(screen.getAllByRole('combobox')[0], 'Remote');

    expect(screen.getByText('React Developer Intern')).toBeInTheDocument();
    expect(screen.queryByText('Java Intern')).not.toBeInTheDocument();
  });


  it('shows an error state when the job API fails', async () => {
    mocks.fetchJobs.mockRejectedValueOnce(new Error('Network unavailable'));
    renderOpportunities();
    expect(await screen.findByText('Unable to load opportunities')).toBeInTheDocument();
    expect(screen.getByText('Network unavailable')).toBeInTheDocument();
  });

  it('shows the empty state when the API returns no jobs', async () => {
    mocks.fetchJobs.mockResolvedValueOnce({
      jobs: [],
      total: 0,
    });

    renderOpportunities();
    expect(await screen.findByText('No opportunities found')).toBeInTheDocument();
  });

});
