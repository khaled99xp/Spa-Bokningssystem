import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { useHolidays } from './useHolidays';

const TestComponent: React.FC<{ year: number }> = ({ year }) => {
  const { holidays, loading, error } = useHolidays(year);
  return (
    <div>
      <div aria-label="loading">{loading ? 'loading' : 'done'}</div>
      <div aria-label="error">{error ? 'yes' : 'no'}</div>
      <div aria-label="count">{holidays.length}</div>
    </div>
  );
};

describe('useHolidays hook', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    jest.resetAllMocks();
    global.fetch = originalFetch as any;
  });

  test('loads holidays for a given year', async () => {
    const mockData = { dagar: [{ datum: '2025-01-01', 'röd dag': 'Ja', helgdag: 'Nyårsdagen' }] };
    global.fetch = jest.fn().mockResolvedValue({ json: async () => mockData } as any);

    render(<TestComponent year={2025} />);
    expect(screen.getByLabelText('loading').textContent).toBe('loading');

    await waitFor(() => expect(screen.getByLabelText('loading').textContent).toBe('done'));
    expect(screen.getByLabelText('error').textContent).toBe('no');
    expect(screen.getByLabelText('count').textContent).toBe('1');
  });

  test('handles fetch error and returns empty holidays', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('network'));

    render(<TestComponent year={2025} />);
    await waitFor(() => expect(screen.getByLabelText('loading').textContent).toBe('done'));
    expect(screen.getByLabelText('error').textContent).toBe('yes');
    expect(screen.getByLabelText('count').textContent).toBe('0');
  });
});
