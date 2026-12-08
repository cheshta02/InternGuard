import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import PageContainer from "./components/layout/PageContainer";
import SkeletonLoader from "./components/common/SkeletonLoader";

import { useAuth } from "./context/AuthContext";

const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Analyze = lazy(() => import("./pages/Analyze"));
const Auth = lazy(() => import("./pages/Auth"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const Directory = lazy(() => import("./pages/Directory"));
const Opportunity = lazy(() => import("./pages/opportunity"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/register" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <PageContainer>
        <Suspense fallback={<SkeletonLoader variant="page" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/analyze" element={<Analyze />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/register" element={<Auth />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/directory" element={<Directory />} />
            <Route path="/opportunity" element={<Opportunity />} />
            <Route
              path="/profile"
              element={ <ProtectedRoute> <Profile /> </ProtectedRoute> }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </PageContainer>

      <Footer />
    </BrowserRouter>
  );
}

export default App;