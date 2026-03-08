import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from "./authentication/Login";
import Signup from "./authentication/Signup";
import Home from "./components/Home"; // Isay import karna mat bhuliyega

function App() {
  // Redux state se check kar rahe hain ke user login hai ya nahi
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <Router>
      <Routes>
        {/* Public Routes: Agar user login hai toh inka koi kaam nahi, home bhej do */}
        <Route 
          path="/login" 
          element={!isAuthenticated ? <Login /> : <Navigate to="/" />} 
        />
        <Route 
          path="/signup" 
          element={!isAuthenticated ? <Signup /> : <Navigate to="/" />} 
        />

        {/* Protected Home Route: Sirf login users ke liye */}
        <Route 
          path="/" 
          element={isAuthenticated ? <Home /> : <Navigate to="/login" />} 
        />

        {/* Agar user kisi ghalat URL par jaye toh login par bhej do */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;