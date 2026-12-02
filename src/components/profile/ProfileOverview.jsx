import ProfilePicture from "./ProfilePicture";
import profile from "../../assets/profile.svg";

const planNames = {
    free: "Free",
    "guard-monthly": "Guard+ Monthly",
    "guard-six-month": "Guard+ 6 Months",
    "guard-yearly": "Guard+ Yearly",
};

export default function ProfileOverview({
    user,
    profilePicture,
    onProfilePictureChange,
}) {
    return (
        <section className="profile-overview">

            <ProfilePicture src={profilePicture || profile} onChange={onProfilePictureChange} />
            <h1>{user?.fullName || "User"}</h1>

            {user?.plan && user.plan !== "free" && (
                <span className="premium-badge"> Guard+ Premium </span>
            )}

            <p> Current Plan: {planNames[user?.plan] || "Free"} </p>

        </section>
    );
}