import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Directory from '../../../pages/Directory';

describe('Directory page', () => {
  it('renders the reported opportunities directory', () => {
    render(<Directory />);

    expect(
      screen.getByRole('heading', { name: 'Reported Opportunities' })
    ).toBeInTheDocument();

    expect(
      screen.getAllByRole('button', { name: 'View Details' }).length
    ).toBeGreaterThan(0);
  });

  it('filters scam reports by risk level', async () => {
    const user = userEvent.setup();
    render(<Directory />);
    const riskFilter = screen.getByLabelText('Risk Level');
    await user.selectOptions(riskFilter, 'High');

    expect(riskFilter).toHaveValue('High');
    expect(screen.getAllByText('High Risk').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Low Risk', { exact: true })).toHaveLength(1);
  });

  it('filters scam reports by company or role search', async () => {
    const user = userEvent.setup();
    render(<Directory />);

    await user.type(
      screen.getByLabelText('Search'),
      'Global Career Hub'
    );

    expect(
      screen.getByRole('heading', { name: 'Global Career Hub' })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', {
        name: 'BrightPath Technologies'
      })
    ).not.toBeInTheDocument();
  });

  it('opens and closes a scam report details view', async () => {
    const user = userEvent.setup();
    render(<Directory />);
    await user.click(screen.getAllByRole('button', { name: 'View Details' })[0]);
    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close/i }));
  });
});
