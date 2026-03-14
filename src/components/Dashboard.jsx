import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../services/firebase";
import { listenToDeviceStatus, toggleDevice } from "../services/deviceService";
import DeviceCard from "./DeviceCard";
import VoiceControl from "./VoiceControl";
import { FaPowerOff, FaUserCircle, FaSun, FaMoon } from "react-icons/fa";

const Dashboard = ({ isDarkMode, toggleTheme }) => {
  const [lightStatus, setLightStatus] = useState(false);
  const [fanStatus, setFanStatus] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    const unsubLight = listenToDeviceStatus("light", (status) => setLightStatus(status));
    const unsubFan = listenToDeviceStatus("fan", (status) => setFanStatus(status));

    return () => {
      unsubLight();
      unsubFan();
    };
  }, []);

  const handleSignOut = () => {
    signOut(auth).catch((error) => console.error(error));
  };

  return (
    <div className="min-h-[85vh] bg-background p-6 transition-colors duration-500">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Section */}
        <header className="flex justify-between items-center glass-card p-3 sm:p-4 rounded-2xl sm:rounded-3xl relative overflow-hidden flex-wrap sm:flex-nowrap gap-2">
          
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="bg-primary/20 p-1.5 sm:p-2 rounded-full shrink-0">
              <FaUserCircle className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary truncate">
                SmartRoom
              </h2>
              <p className="text-xs sm:text-sm text-textMuted hidden sm:block truncate">
                Welcome back, {user?.email}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              onClick={toggleTheme}
              className="p-2 sm:p-3 bg-surface border border-black/5 dark:border-white/10 rounded-full shadow hover:text-primary text-textMuted transition-all"
              title="Toggle Theme"
            >
              {isDarkMode ? <FaSun className="w-4 h-4 sm:w-5 sm:h-5"/> : <FaMoon className="w-4 h-4 sm:w-5 sm:h-5"/>}
            </button>

            <button 
              onClick={handleSignOut}
              className="flex items-center justify-center gap-2 p-2 sm:px-4 sm:py-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors text-accent hover:text-accent/80 font-medium"
            >
              <FaPowerOff className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>

        </header>

        {/* Main Content */}
        <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Column: Device Control */}
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold mb-4 text-textMain">Devices</h3>
            
            <DeviceCard 
              name="Main Room Light"
              status={lightStatus}
              iconType="light"
              onToggle={() => toggleDevice("light")}
            />
            
            <DeviceCard 
              name="Ceiling Fan"
              status={fanStatus}
              iconType="fan"
              onToggle={() => toggleDevice("fan")}
            />
          </div>

          {/* Right Column: Voice Control */}
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold mb-4 text-textMain">Voice Assistant</h3>
            <VoiceControl statuses={{ light: lightStatus, fan: fanStatus }} />
          </div>

        </main>
      </div>
    </div>
  );
};

export default Dashboard;