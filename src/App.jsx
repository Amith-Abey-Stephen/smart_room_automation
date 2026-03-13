import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./services/firebase";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Footer from "./components/Footer";
import InstallPWA from "./components/InstallPWA";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize theme from local storage or default to true (dark)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-t-8 border-r-8 border-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="antialiased min-h-screen bg-background text-textMain selection:bg-primary/50 flex flex-col transition-colors duration-500 relative">
      <InstallPWA />
      <div className="flex-grow">
        {user ? (
          <Dashboard isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
        ) : (
          <Login setUser={setUser} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
        )}
      </div>
      <Footer />
    </div>
  );
}

export default App;