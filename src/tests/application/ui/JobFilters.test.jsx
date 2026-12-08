import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import JobFilters from '../../../components/opportunity/JobFilters';

const initialFilters = {
  search: '',
  location: 'India',
  workMode: 'All',
  category: '',
  sort: 'latest'
};

describe('JobFilters', () => {

  it('renders search, location, work mode, category and sort controls', () => {
    render(<JobFilters filters={initialFilters} onFilterChange={vi.fn()} onClear={vi.fn()} />);
    expect(screen.getByPlaceholderText('Job, company or skill...')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g. Delhi')).toBeInTheDocument();
    expect(screen.getAllByRole('combobox')[0]).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
    expect(screen.getAllByRole('combobox')[1]).toBeInTheDocument();

  });


  it('updates the search filter', () => {
    const onFilterChange = vi.fn();
    render(<JobFilters filters={initialFilters} onFilterChange={onFilterChange} onClear={vi.fn()} />);

    fireEvent.change(
      screen.getByPlaceholderText('Job, company or skill...'),
      { target: { value: 'React' } }
    );

    expect(onFilterChange).toHaveBeenCalledWith('search', 'React');

  });


  it('updates work mode and sort selection', async () => {
    const onFilterChange = vi.fn();
    const user = userEvent.setup();

    render(<JobFilters filters={initialFilters} onFilterChange={onFilterChange} onClear={vi.fn()} />);

    await user.selectOptions(
      screen.getByLabelText('Work Mode'),
      'Remote'
    );

    expect(onFilterChange).toHaveBeenCalledWith('workMode', 'Remote');

    await user.selectOptions(
      screen.getByLabelText('Sort By'),
      'salary-high'
    );

    expect(onFilterChange).toHaveBeenCalledWith('sort', 'salary-high');

  });


  it('calls the clear callback when Clear Filters is clicked', async () => {
    const onClear = vi.fn();
    const user = userEvent.setup();
    render(<JobFilters filters={initialFilters} onFilterChange={vi.fn()} onClear={onClear} />);
    await user.click(
      screen.getByRole('button', { name: 'Clear Filters' })
    );
    expect(onClear).toHaveBeenCalledOnce();

  });

});
