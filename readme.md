# 🛡️InternGuard

InternGuard helps students and job seekers check internship and job offers for warning signs before they apply. Paste a job description or upload a screenshot of a posting or offer letter, and the application highlights suspicious details, gives a risk score and suggests what to do next.

It also includes a directory of reported scams and a section for browsing live internship and job listings.

## Live Demo
 
Check out the live project here : https://intern-guard-azure.vercel.app/

## Features

🔍**Opportunity analysis**

- Check job descriptions by pasting text or uploading screenshots of postings and offer letters.
- See both warning signs and reassuring details found in the content.
- Receive an overall risk score, a risk level and practical recommendations.

### 🚨Scam directory

- Browse reported internship and job scams.
- Filter reports and read details of common fraudulent practices.

### 💼Opportunities

- Search listings from the Adzuna API by keyword and location.
- View company, location, stipend and work mode (remote, hybrid or on-site).
- Save listings to your profile.

### 👤Accounts and support

- Registration, login and profile management.
- Analysis history, saved opportunities and plan selection.
- Password recovery through security questions.
- Contact form for questions, feedback and reports of suspicious offers, delivered through EmailJS.

## How the Risk Score Works

1. The submitted text or screenshot is sent to the Google Gemini API.
2. Gemini lists the warning signs and positive indicators it finds.
3. The application gives each warning sign a weight and calculates the final score itself. Gemini does not produce the score.
4. The score is placed in one of three bands:

| Score   | Risk level |
| ------- | ---------- |
| 0–29   | Low        |
| 30–59  | Medium     |
| 60–100 | High       |

Signs the analysis looks for include:

- Registration fees or upfront payments
- Requests for OTPs, passwords or bank details
- Unrealistic salary or stipend offers
- Guaranteed job claims
- Suspicious recruiter contact details
- Urgent payment demands or unusual selection processes
- Missing or unclear company information

## Technology

| Area                 | Tools                                |
| -------------------- | ------------------------------------ |
| Frontend             | React 19, JavaScript, HTML5, CSS3    |
| Build                | Vite                                 |
| Analysis             | Google Gemini API                    |
| Job listings         | Adzuna API                           |
| Email                | EmailJS                              |
| Forms and validation | React Hook Form, Zod                 |
| State                | React Context API, Redux Toolkit     |
| Routing              | React Router                         |
| Testing              | Vitest, React Testing Library, JSDOM |
| Linting              | ESLint                               |

## 📁Project Structure

```Shell
InternGuard/
├── public/
├── src/
│   ├── assets/
│   ├── components/     # about, analyze, auth, common, contactUs,
│   │                   # directory, home, layout, opportunity, profile
│   ├── context/
│   ├── pages/
│   ├── redux/
│   ├── schemas/
│   ├── services/
│   ├── styles/
│   ├── tests/          # analysis and application suites
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── .env.local
├── index.html
├── package.json
└── vite.config.js
```

## Getting Started

You will need Node.js, npm and Git installed.

1. Clone the repository and move into the project folder:

   ```bash
   git clone https://github.com/cheshta02/InternGuard.git
   cd InternGuard/InternGuard
   ```
2. Install the dependencies:

   ```bash
   npm install
   ```
3. Create a `.env.local` file in the project root with your own keys:

   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key

   VITE_ADZUNA_APP_ID=your_adzuna_app_id
   VITE_ADZUNA_APP_KEY=your_adzuna_app_key

   VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
   VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
   VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
   ```

   Keys can be obtained from [Google AI Studio](https://aistudio.google.com/), [Adzuna](https://developer.adzuna.com/) and [EmailJS](https://www.emailjs.com/). Do not commit `.env.local` to the repository.
4. Start the development server:

   ```bash
   npm run dev
   ```

   Open the local address shown in the terminal.

## Scripts

| Command                   | Purpose                         |
| ------------------------- | ------------------------------- |
| `npm run dev`           | Start the development server    |
| `npm run build`         | Create a production build       |
| `npm run preview`       | Preview the production build    |
| `npm run lint`          | Run ESLint                      |
| `npm test`              | Run tests in watch mode         |
| `npm run test:run`      | Run all tests once              |
| `npm run test:coverage` | Generate a coverage report (V8) |

## 🧪 Testing

The test suite covers risk calculation, the analysis form and result components, authentication, login and registration, the scam directory, opportunity filtering and API services, the contact form and the profile page.

## ⚠️ Limitations

- InternGuard is an aid, not a guarantee. Treat its findings as pointers that need your own checking.
- Accounts and related data are currently stored in the browser's local storage, so they are not suitable for sensitive information.
- Job listings depend on the Adzuna API being available and correctly configured.
- API keys must be set up locally before the matching features will work.

## 🔮Planned Improvements

- A backend for secure authentication and data storage
- Better scam reporting and verification
- Deeper company verification
- More sources for internship and job listings
- Further testing to improve the accuracy of the analysis
- Improved history and saved-opportunity management

## 📌Disclaimer

InternGuard is built for educational and informational purposes. It does not verify employers or confirm that any listing is genuine. Before sharing personal details, making a payment or accepting an offer, check the employer through reliable sources.

---

Developed by [Cheshta Singal](https://github.com/cheshta02)
