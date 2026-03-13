import { useState, useEffect } from "react";
import { FaDownload, FaTimes } from "react-icons/fa";

const InstallPWA = () => {
  const [installPromptEvent, setInstallPromptEvent] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if the user has already dismissed or installed
    const hasDismissed = localStorage.getItem("pwa-dismissed") === "true";
    
    const readyToInstall = (e) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      if (!hasDismissed) {
        setInstallPromptEvent(e);
        setIsVisible(true);
      }
    };

    window.addEventListener("beforeinstallprompt", readyToInstall);

    return () => {
      window.removeEventListener("beforeinstallprompt", readyToInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPromptEvent) return;
    
    setIsVisible(false);
    
    // Show the install prompt
    installPromptEvent.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await installPromptEvent.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }
    
    // We can't use the prompt again
    setInstallPromptEvent(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem("pwa-dismissed", "true");
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-11/12 max-w-sm z-50 animate-fade-in-up">
      <div className="glass-card bg-primary/95 text-white p-4 flex items-center justify-between shadow-2xl border border-white/20">
        <div className="flex flex-col">
          <h4 className="font-semibold text-base mb-1">Install SmartRoom App</h4>
          <p className="text-sm opacity-90 line-clamp-1">Add to home screen strictly.</p>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={handleDismiss}
            className="p-2 bg-black/10 hover:bg-black/20 rounded-lg transition-colors"
            title="Dismiss"
          >
            <FaTimes />
          </button>
          
          <button 
            onClick={handleInstall}
            className="flex items-center gap-2 bg-white text-primary hover:bg-white/90 font-medium px-4 py-2 rounded-xl shadow-md transition-all active:scale-95"
          >
            <FaDownload className="text-sm" /> Install
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstallPWA;
