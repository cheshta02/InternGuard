import EmptyHistory from "./EmptyHistory";

export default function AnalysisHistory({
  history = [],
  savedOpportunities = [],
  onRemoveSaved,
}) {
  return (
    <div className="profile-content-sections">
      <section className="analysis-history">
        <h2>Scan History</h2>

        {history.length === 0 ? (
          <EmptyHistory />
        ) : (
          history.map((item) => (
            <article className="history-item" key={item.id}>
              <div className="history-item-content">
                <h3> {item.job_title || "Internship / Job Opportunity"} </h3>
                <p> <strong>Company:</strong>{" "} {item.company_name || "Not specified"} </p>

                <p>
                  <strong>Risk score:</strong>{" "}
                  {item.riskScore ?? "N/A"}/100 ·{" "}
                  {item.riskLevel || "Not available"}
                </p>

                <p>
                  <strong>Analyzed:</strong>{" "}
                  {item.analyzedAt ? new Date(item.analyzedAt).toLocaleString() : "Date unavailable"}
                </p>

                {item.summary && (<p className="history-summary">{item.summary}</p>)}
              </div>
            </article>
          ))
        )}
      </section>

      <section className="saved-opportunities">
        <h2>Saved Opportunities</h2>

        {savedOpportunities.length === 0 ? (
          <div className="empty-history">
            <h3>No saved opportunities yet</h3>
            <p> Save interesting internships from the Opportunities page and they will appear here. </p>
          </div>
        ) : (
          savedOpportunities.map((job) => (
            <article className="history-item" key={job.id}>
              <div className="history-item-content">
                <h3>{job.title || "Untitled Opportunity"}</h3>
                <p>
                  <strong>Company:</strong>{" "}
                  {job.company || "Not specified"}
                </p>
                <p>
                  <strong>Location:</strong>{" "}
                  {job.location || "Not specified"}
                </p>
                <p>
                  <strong>Stipend:</strong>{" "}
                  {job.stipend || "Not disclosed"}
                </p>
                <p>
                  <strong>Saved:</strong>{" "}
                  {job.savedAt ? new Date(job.savedAt).toLocaleDateString() : "Date unavailable"}
                </p>
                {job.sourceUrl && (
                  <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer"> View original listing </a>
                )}
              </div>

              <button type="button" onClick={() => onRemoveSaved?.(job)}> Remove </button>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
