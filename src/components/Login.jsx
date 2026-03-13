import { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../services/firebase";
import { FaUserShield, FaSun, FaMoon } from "react-icons/fa";

const Login = ({ setUser, isDarkMode, toggleTheme }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isRegistering) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        setUser(userCredential.user);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        setUser(userCredential.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden transition-colors duration-500">
      
      {/* Background decorations */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 blur-[100px] rounded-full" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 blur-[100px] rounded-full" />

      {/* Theme Toggle */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={toggleTheme}
          className="p-3 bg-surface/50 border border-black/5 dark:border-white/10 rounded-full shadow-lg backdrop-blur text-textMuted hover:text-primary transition-all duration-300"
          aria-label="Toggle dark mode"
        >
          {isDarkMode ? <FaSun className="w-5 h-5" /> : <FaMoon className="w-5 h-5" />}
        </button>
      </div>

      <div className="glass-card w-full max-w-md p-8 relative z-10 shadow-2xl">
        <div className="text-center mb-8">
          <FaUserShield className="w-16 h-16 mx-auto text-primary mb-4" />
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
            SmartRoom AI
          </h2>
          <p className="text-sm text-textMuted mt-2">
            Control your IoT devices from anywhere.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 text-textMain" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              className="input-field w-full"
              placeholder="admin@smartroom.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-textMain" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              className="input-field w-full"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="bg-accent/10 border border-accent/20 text-accent p-3 rounded-lg text-sm text-center">
              {error.replace("Firebase: ", "")}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex justify-center items-center"
          >
            {loading ? "Authenticating..." : (isRegistering ? "Sign Up" : "Sign In")}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-textMuted">
          {isRegistering ? "Already have an account?" : "Need an account?"}{" "}
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-primary hover:text-secondary font-medium transition-colors cursor-pointer"
          >
            {isRegistering ? "Log in here" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;