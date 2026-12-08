import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchJobs } from '../../../services/jobApi';

afterEach(() => vi.unstubAllGlobals());

describe('fetchJobs', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_ADZUNA_APP_ID', 'test-app-id');
    vi.stubEnv('VITE_ADZUNA_APP_KEY', 'test-app-key');
  });

  it('requests Adzuna jobs with the supplied keyword and location and normalizes results', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        count: 1,
        results: [{
          id: '123', title: 'Remote React Intern', description: 'Work from home with React',
          company: { display_name: 'Example Ltd' }, location: { display_name: 'India' },
          salary_min: 15000, category: { label: 'IT Jobs' }, created: '2026-08-01', redirect_url: 'https://example.com/job/123',
        }],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchJobs({ keyword: 'React', location: 'Delhi', page: 2 });
    expect(fetchMock).toHaveBeenCalledOnce();
    const requestedUrl = new URL(fetchMock.mock.calls[0][0]);
    expect(requestedUrl.pathname).toBe('/v1/api/jobs/in/search/2');
    expect(requestedUrl.searchParams.get('what')).toBe('React');
    expect(requestedUrl.searchParams.get('where')).toBe('Delhi');
    expect(result.total).toBe(1);
    expect(result.jobs[0]).toMatchObject({
      id: 'adzuna-123', title: 'Remote React Intern', company: 'Example Ltd',
      location: 'India', stipend: '₹15,000/month', salaryMin: 15000,
      workMode: 'Remote', category: 'IT Jobs', source: 'Adzuna',
    });
  });

  it('uses default keyword, location and page when no options are supplied', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ results: [], count: 0 }) });
    vi.stubGlobal('fetch', fetchMock);
    await fetchJobs();
    const requestedUrl = new URL(fetchMock.mock.calls[0][0]);
    expect(requestedUrl.pathname.endsWith('/1')).toBe(true);
    expect(requestedUrl.searchParams.get('what')).toBe('intern');
    expect(requestedUrl.searchParams.get('where')).toBe('India');
  });

  it('throws an error when the API responds with a non-success status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    await expect(fetchJobs()).rejects.toThrow('Adzuna API error: 503');
  });

  it('returns an empty jobs array when the API response has no results field', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ count: 0 }) }));
    await expect(fetchJobs()).resolves.toEqual({ jobs: [], total: 0 });
  });
});
