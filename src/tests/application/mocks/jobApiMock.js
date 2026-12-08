export const mockJobs = [
  {
    id: 'adzuna-101',
    title: 'Frontend Developer Intern',
    company: 'Example Technologies',
    location: 'Delhi',
    stipend: '₹15,000/month',
    salaryMin: 15000,
    description: 'Work with React and JavaScript on frontend features.',
    workMode: 'Remote',
    category: 'IT Jobs',
    postedDate: '2026-08-01',
    source: 'Adzuna',
    sourceUrl: 'https://example.com/jobs/101',
  },
  {
    id: 'adzuna-102',
    title: 'Java Developer Intern',
    company: 'Sample Software',
    location: 'Mumbai',
    stipend: '₹10,000/month',
    salaryMin: 10000,
    description: 'Assist with Java backend development.',
    workMode: 'On-site',
    category: 'Software',
    postedDate: '2026-07-30',
    source: 'Adzuna',
    sourceUrl: 'https://example.com/jobs/102',
  },
];

export const mockJobApiSuccess = {
  jobs: mockJobs,
  total: mockJobs.length,
};
