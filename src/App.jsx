import { BrowserRouter, Routes, Route , Navigate } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import PageContainer from "./components/layout/PageContainer";

import Home from "./pages/Home";
import About from "./pages/About";
import Analyze from "./pages/Analyze";
import Auth from "./pages/Auth";
import ContactUs from "./pages/ContactUs";
import Directory from "./pages/Directory";
import Opportunity from "./pages/opportunity";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

import {useAuth} from "./context/AuthContext";

function ProtectedRoute({children}){
  const {user} = useAuth();
  if(!user){
    return <Navigate to="/register" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <PageContainer>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/analyze" element={<Analyze />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/register" element={<Auth />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/directory" element={<Directory />} />
          <Route path="/opportunity" element={<Opportunity />} />
          <Route path="/profile" 
            element={
              <ProtectedRoute>
                <Profile/>
              </ProtectedRoute>}>
          </Route>
          <Route path="*" element={<NotFound/>} />
        </Routes>
      </PageContainer>

      <Footer />
    </BrowserRouter>
  );
}

export default App;