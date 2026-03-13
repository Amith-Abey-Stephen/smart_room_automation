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
        <header className="flex justify-between items-center glass-card p-4 rounded-3xl relative">
          
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-2 rounded-full">
              <FaUserCircle className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                SmartRoom
              </h2>
              <p className="text-sm text-textMuted hidden sm:block">
                Welcome back, {user?.email}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-3 bg-surface border border-black/5 dark:border-white/10 rounded-full shadow hover:text-primary text-textMuted transition-all"
              title="Toggle Theme"
            >
              {isDarkMode ? <FaSun /> : <FaMoon />}
            </button>

            <button 
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors text-accent hover:text-accent/80 font-medium"
            >
              <FaPowerOff />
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