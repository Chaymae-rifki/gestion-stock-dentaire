
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { LoginForm } from "@/components/LoginForm";
import { Dashboard } from "@/components/Dashboard";

const Index = () => {
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Vérifier si on revient du dashboard via navigation
  useEffect(() => {
    if (location.state?.showDashboard) {
      setIsLoggedIn(true);
    }
  }, [location.state]);

  const handleLogin = (credentials: { email: string; password: string }) => {
    // Pour cette démo, nous acceptons n'importe quels identifiants
    console.log("Tentative de connexion:", credentials);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {!isLoggedIn ? (
        <LoginForm onLogin={handleLogin} />
      ) : (
        <Dashboard onLogout={handleLogout} />
      )}
    </div>
  );
};

export default Index;
