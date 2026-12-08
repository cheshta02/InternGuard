import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import JobCard from "../components/opportunity/JobCard";
import JobFilters from "../components/opportunity/JobFilters";
import JobDetails from "../components/opportunity/JobDetails";
import UpgradePrompt from "../components/opportunity/UpgradePrompt";
import MainSection from "../components/opportunity/MainSection";
import Pagination from "../components/common/Pagination";

import { useAuth } from "../context/AuthContext";

import {
  clearOpportunityFilters,
  loadOpportunities,
  setOpportunityFilter,
} from "../redux/opportunitySlice";

import "../styles/opportunity.css";
import "../styles/pagination.css";

const ITEMS_PER_PAGE = 6;

const Opportunities = () => {
  const { user, toggleSavedOpportunity } = useAuth();

  const dispatch = useDispatch();

  const {
    jobs,
    filters,
    status,
    error
  } = useSelector((state) => state.opportunities);

  const [selectedJob, setSelectedJob] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const hasPremiumAccess =
    user?.plan != null && user.plan !== "free";

  useEffect(() => {
    if (!hasPremiumAccess) return undefined;

    const timer = window.setTimeout(() => {
      dispatch(
        loadOpportunities({
          keyword: filters.search.trim() || "internship",
          location: filters.location.trim() || "India",
        })
      );
    }, 600);

    return () => window.clearTimeout(timer);

  }, [
    dispatch,
    filters.search,
    filters.location,
    hasPremiumAccess
  ]);

  const filteredJobs = useMemo(() => {
    let result = jobs;

    const search = filters.search.trim().toLowerCase();

    if (search) {
      result = result.filter((job) =>
        `${job.title} ${job.company} ${job.description} ${job.category}`
          .toLowerCase()
          .includes(search)
      );
    }

    if (filters.workMode !== "All") {
      result = result.filter(
        (job) => job.workMode === filters.workMode
      );
    }

    const category = filters.category.trim().toLowerCase();

    if (category) {
      result = result.filter(
        (job) => job.category.toLowerCase().includes(category)
      );
    }

    result = [...result];

    if (filters.sort === "salary-high") {
      result.sort((a, b) => b.salaryMin - a.salaryMin);

    } else if (filters.sort === "salary-low") {
      result.sort((a, b) => a.salaryMin - b.salaryMin);

    } else if (filters.sort === "company") {
      result.sort((a, b) =>
        a.company.localeCompare(b.company)
      );

    } else {
      result.sort(
        (a, b) =>
          new Date(b.postedDate || 0) -
          new Date(a.postedDate || 0)
      );
    }

    return result;

  }, [jobs, filters]);

  // Calculate pagination values after filtering and sorting
  const totalPages = Math.ceil(
    filteredJobs.length / ITEMS_PER_PAGE
  );

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const currentJobs = filteredJobs.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  // Reset to first page when filters or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    filters.search,
    filters.location,
    filters.workMode,
    filters.category,
    filters.sort
  ]);

  // Keep the current page valid if the result count decreases
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleFilterChange = (key, value) => {
    dispatch(setOpportunityFilter({ key, value }));
  };

  const handleRetry = () => {
    dispatch(
      loadOpportunities({
        keyword: filters.search.trim() || "internship",
        location: filters.location.trim() || "India",
      })
    );
  };

  if (!hasPremiumAccess) {
    return <UpgradePrompt isLoggedIn={Boolean(user)} />;
  }

  return (
    <div className="opportunities-page">

      <MainSection />

      <JobFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onClear={() => dispatch(clearOpportunityFilters())}
      />

      {(status === "idle" || status === "loading") && (
        <div className="jobs-state">
          <div className="loader" />
          <p>Finding opportunities...</p>
        </div>
      )}

      {status === "failed" && (
        <div className="jobs-state error-state">
          <h3>Unable to load opportunities</h3>
          <p>{error}</p>
          <button onClick={handleRetry}>
            Try Again
          </button>
        </div>
      )}

      {status === "succeeded" && filteredJobs.length === 0 && (
        <div className="jobs-state">
          <h3>No opportunities found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      )}

      {status === "succeeded" && filteredJobs.length > 0 && (
        <>
          <div className="results-header">
            <p>
              Showing <strong>{filteredJobs.length}</strong> opportunities
            </p>
          </div>

          <div className="jobs-grid">
            {currentJobs.map((job) => {
              const isSaved = (user?.savedOpportunities || []).some(
                (savedJob) =>
                  String(savedJob.id) === String(job.id)
              );

              return (
                <JobCard
                  key={job.id}
                  job={job}
                  onViewDetails={setSelectedJob}
                  onToggleSave={toggleSavedOpportunity}
                  isSaved={isSaved}
                />
              );
            })}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      {selectedJob && (
        <JobDetails
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
        />
      )}

    </div>
  );
};

export default Opportunities;