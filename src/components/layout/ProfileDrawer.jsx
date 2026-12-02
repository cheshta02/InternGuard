import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import ProfilePicture from "../profile/ProfilePicture";
import ProfileDetails from "../profile/ProfileDetails";

import "../../styles/profile.css";
import profile from "../../assets/profile.svg";

export default function ProfileDrawer() {
    const navigate = useNavigate();
    const { user, logout, updateProfilePicture } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const handleHistory = () => {
        setIsOpen(false);
        navigate("/profile");
    };

    const handleUpgrade = () => {
        setIsOpen(false);
        navigate("/profile?section=plan");
    };

    const handleLogout = () => {
        setIsOpen(false);
        logout();
        navigate("/");
    };

    return (
        <div className="profile-drawer-container">

            <img src={user?.profilePicture || profile} alt="Profile" className="profile-button" onClick={() => setIsOpen(!isOpen)} />

            {isOpen && (
                <aside className="profile-drawer">

                    <button type="button" className="profile-drawer-close" onClick={() => setIsOpen(false)} aria-label="Close profile"> × </button>
                    <ProfilePicture src={user?.profilePicture || profile} onChange={updateProfilePicture}/>
                    <ProfileDetails user={user} />
                    <button type="button" onClick={handleHistory}> History </button>
                    <button type="button" onClick={handleUpgrade}> Upgrade Plan </button>
                    <button type="button" onClick={handleLogout}> Log Out </button>

                </aside>
            )}

        </div>
    );
}