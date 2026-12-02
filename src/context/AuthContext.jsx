import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);
const readJSON = (key, fallback) => {
  try {
    const storedValue = localStorage.getItem(key);
    return storedValue ? JSON.parse(storedValue) : fallback;
  } catch (error) {
    console.error(`Could not read ${key} from localStorage:`, error);
    return fallback;
  }
};

const prepareUser = (user) => ({
  ...user,
  analysisHistory: Array.isArray(user?.analysisHistory) ? user.analysisHistory : [],
  savedOpportunities: Array.isArray(user?.savedOpportunities) ? user.savedOpportunities : [],
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = readJSON("internGuardUser", null);
    return savedUser ? prepareUser(savedUser) : null;
  });

  const saveUser = (updatedUser) => {
    const updated = prepareUser(updatedUser);

    try {
      localStorage.setItem("internGuardUser", JSON.stringify(updated));

      const users = readJSON("internGuardUsers", []);
      const updatedUsers = users.map((account) => account.email === updated.email ? updated : account);
      if (!updatedUsers.some((account) => account.email === updated.email)) {
        updatedUsers.push(updated);
      }

      localStorage.setItem("internGuardUsers", JSON.stringify(updatedUsers));
      setUser(updated);
      return true;
    } catch (error) {
      console.error("Could not save user data:", error);
      return false;
    }
  };

  const register = async (userData) => {
    const users = readJSON("internGuardUsers", []);
    const email = userData.email.trim().toLowerCase();

    if (users.some((account) => account.email === email)) {
      throw new Error("An account with this email already exists.");
    }

    const newUser = prepareUser({
      ...userData, email
    });

    users.push(newUser);
    localStorage.setItem("internGuardUsers", JSON.stringify(users));
    localStorage.setItem("internGuardUser", JSON.stringify(newUser));
    setUser(newUser);
  };

  const login = async ({ email, password }) => {
    const users = readJSON("internGuardUsers", []);
    const normalizedEmail = email.trim().toLowerCase();

    const foundUser = users.find(
      (account) => account.email === normalizedEmail && account.password === password
    );

    if (!foundUser) {
      throw new Error("Invalid email or password.");
    }

    const activeUser = prepareUser(foundUser);
    localStorage.setItem("internGuardUser", JSON.stringify(activeUser));
    setUser(activeUser);
  };

  const resetPassword = async ({email, question, answer, newPassword
  }) => {
    const users = readJSON("internGuardUsers", []);
    const userIndex = users.findIndex((account) => account.email === email.trim().toLowerCase());

    if (userIndex === -1) {
      throw new Error("No account found with this email.");
    }

    const existingUser = users[userIndex];
    const securityQuestion = existingUser.securityQuestions?.find((item) => item.question === question);

    if (!securityQuestion) {
      throw new Error("Security question could not be verified.");
    }

    if (
      securityQuestion.answer.trim().toLowerCase() !==
      answer.trim().toLowerCase()
    ) {
      throw new Error("Incorrect answer. Please try again.");
    }

    users[userIndex] = {
      ...existingUser, password: newPassword,
    };

    localStorage.setItem("internGuardUsers", JSON.stringify(users));
    return true;
  };

  const logout = () => {
    localStorage.removeItem("internGuardUser");
    setUser(null);
  };

  const updateProfilePicture = (profilePicture) => {
    if (!user) return;
    saveUser({ ...user, profilePicture });
  };

  const updatePlan = (plan) => {
    if (!user) return;
    saveUser({ ...user, plan });
  };

  const addAnalysis = (analysis) => {
    if (!user) {
      console.warn("Analysis was not saved because no user is logged in.");
      return false;
    }

    const newAnalysis = {
      ...analysis,
      id: `analysis-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      analyzedAt: new Date().toISOString(),
    };

    return saveUser({
      ...user, analysisHistory: [newAnalysis, ...(user.analysisHistory || [])],
    });
  };

  const toggleSavedOpportunity = (job) => {
    if (!user) {
      console.warn("Opportunity was not saved because no user is logged in.");
      return false;
    }

    if (!job?.id) {
      console.error("Cannot save this opportunity: job ID is missing.");
      return false;
    }

    const savedJobs = user.savedOpportunities || [];
    const alreadySaved = savedJobs.some((savedJob) => String(savedJob.id) === String(job.id));

    const updatedSavedJobs = alreadySaved ? savedJobs.filter((savedJob) => String(savedJob.id) !== String(job.id))
      : [{ ...job, savedAt: new Date().toISOString() }, ...savedJobs];

    const saved = saveUser({...user, savedOpportunities: updatedSavedJobs});

    return saved ? !alreadySaved : false;
  };

  return (
    <AuthContext.Provider
      value={{user, register, login, resetPassword, logout, updateProfilePicture, updatePlan, addAnalysis, toggleSavedOpportunity}}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
