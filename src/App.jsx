import { Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import ProductList from "./components/ProductList";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
  };



  return (
    <Routes>
      {/* Public Route */}
      <Route
        path="/login"
        element={
          user ? <Navigate to="/dashboard" /> : <Login onLogin={setUser} />
        }
      />

      {/* Protected Dashboard */}
      <Route
        path="/dashboard"
        element={
          user ? (
            <Dashboard user={user} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      {/* Product List (with filters via query params) */}
      <Route
        path="/product-list"
        element={
          user ? <ProductList user={user} /> : <Navigate to="/login" />
        }
      />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;