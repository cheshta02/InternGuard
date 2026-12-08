import "../../styles/skeleton.css";

function SkeletonLoader({ variant = "page", count = 6 }) {
  if (variant === "jobs") {
    return (
      <section className="skeleton-loading-section" role="status" aria-live="polite" aria-label="Loading opportunities">
        <span className="skeleton-sr-only">Loading opportunities... </span>

        <div className="skeleton-jobs-grid">
          {Array.from({ length: count }).map((_, index) => (
            <div className="skeleton-job-card" key={index}>
              <div className="skeleton-job-header">
                <div className="skeleton-job-title">
                  <div className="skeleton-block skeleton-title-line" />
                  <div className="skeleton-block skeleton-company-line" />
                </div>
                <div className="skeleton-block skeleton-source" />
              </div>

              <div className="skeleton-job-info">
                <div className="skeleton-block skeleton-info-line" />
                <div className="skeleton-block skeleton-info-line" />
                <div className="skeleton-block skeleton-info-line" />
                <div className="skeleton-block skeleton-info-line" />
              </div>

              <div className="skeleton-job-description">
                <div className="skeleton-block skeleton-description-line" />
                <div className="skeleton-block skeleton-description-line" />
                <div className="skeleton-block skeleton-description-short" />
              </div>

              <div className="skeleton-job-footer">
                <div className="skeleton-block skeleton-badge" />
                <div className="skeleton-job-buttons">
                  <div className="skeleton-block skeleton-button" />
                  <div className="skeleton-block skeleton-button" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <main className="skeleton-page" role="status" aria-live="polite" aria-label="Loading page">
      <span className="skeleton-sr-only"> Loading page... </span>

      <div className="skeleton-page-hero">
        <div className="skeleton-block skeleton-hero-label" />
        <div className="skeleton-block skeleton-hero-title" />
        <div className="skeleton-block skeleton-hero-title second" />
        <div className="skeleton-block skeleton-hero-text" />
        <div className="skeleton-block skeleton-hero-text short" />
      </div>

      <div className="skeleton-page-content">
        <div className="skeleton-block skeleton-content-heading" />

        <div className="skeleton-page-cards">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="skeleton-page-card" key={index}>
              <div className="skeleton-block skeleton-card-image" />
              <div className="skeleton-block skeleton-card-title" />
              <div className="skeleton-block skeleton-card-text" />
              <div className="skeleton-block skeleton-card-text short" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default SkeletonLoader;