import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import ProfileOverview from "../components/profile/ProfileOverview";
import AnalysisHistory from "../components/profile/AnalysisHistory";
import PlanSelector from "../components/auth/PlanSelector";

import "../styles/profile.css";

const planNames = {
  free: "Free",
  "guard-monthly": "Guard+ Monthly",
  "guard-six-month": "Guard+ 6 Months",
  "guard-yearly": "Guard+ Yearly",
};

export default function Profile() {
  const { user, updateProfilePicture, updatePlan, toggleSavedOpportunity} = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (location.search.includes("section=plan")) {
      document.getElementById("profile-plan")?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [location.search]);

  if (!user) {
    return (
      <main className="profile-page">
        <div className="empty-history">
          <h3>Please log in to view your profile</h3>
          <p> Your scan history and saved opportunities are linked to your account. </p>
          <Link to="/auth">Go to Login</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <ProfileOverview user={user} profilePicture={user.profilePicture} onProfilePictureChange={updateProfilePicture} />

      <section className="profile-plan-section" id="profile-plan">
        <div className="profile-section-heading">
          <div>
            <h2>Manage Your Plan</h2>
            <p> Current plan:{" "} <strong>{planNames[user.plan] || "Free"}</strong> </p>
          </div>
        </div>

        <PlanSelector selectedPlan={user.plan || "free"} onPlanChange={updatePlan}/>
      </section>

      <AnalysisHistory history={user.analysisHistory || []} savedOpportunities={user.savedOpportunities || []} onRemoveSaved={toggleSavedOpportunity}/>
    </main>
  );
}
