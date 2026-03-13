import { useState } from "react";
import { FaMicrophone, FaRobot } from "react-icons/fa";
import { startListening, stopListening, isVoiceSupported } from "../services/voiceService";
import { interpretCommand } from "../services/geminiService";
import { setDeviceStatus } from "../services/deviceService";

const VoiceControl = ({ statuses }) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [processing, setProcessing] = useState(false);
  const [feedback, setFeedback] = useState("");

  if (!isVoiceSupported) {
    return (
      <div className="glass-card p-6 text-center">
        <p className="text-accent">Voice Recognition not supported in this browser.</p>
      </div>
    );
  }

  const handleSpeechResult = async (text) => {
    setTranscript(text);
    setProcessing(true);
    setFeedback("Processing command...");
    setListening(false);

    try {
      // Small basic check, if obvious bypass gemini for speed (optional)
      const lowercase = text.toLowerCase();
      
      let bypassTriggered = false;
      
      // Basic fast bypass for simple commands
      if (lowercase === "turn on the light" || lowercase === "lights on") {
        await setDeviceStatus("light", true);
        setFeedback("Light turned ON.");
        bypassTriggered = true;
      } else if (lowercase === "turn off the light" || lowercase === "lights off") {
        await setDeviceStatus("light", false);
        setFeedback("Light turned OFF.");
        bypassTriggered = true;
      } else if (lowercase === "turn on the fan" || lowercase === "fan on") {
        await setDeviceStatus("fan", true);
        setFeedback("Fan turned ON.");
        bypassTriggered = true;
      } else if (lowercase === "turn off the fan" || lowercase === "fan off") {
        await setDeviceStatus("fan", false);
        setFeedback("Fan turned OFF.");
        bypassTriggered = true;
      }
      
      if (!bypassTriggered) {
        // Fallback to Gemini for complex commands
        const aiResponse = await interpretCommand(text);
        
        if (aiResponse && (aiResponse.device === "light" || aiResponse.device === "fan")) {
          const newStatus = aiResponse.action === "on";
          const dName = aiResponse.device;
          const currentStatus = statuses[dName];

          if (newStatus !== currentStatus) {
            await setDeviceStatus(dName, newStatus);
            setFeedback(`${dName.charAt(0).toUpperCase() + dName.slice(1)} turned ${aiResponse.action.toUpperCase()}.`);
          } else {
            setFeedback(`${dName.charAt(0).toUpperCase() + dName.slice(1)} is already ${aiResponse.action.toUpperCase()}.`);
          }
        } else {
          setFeedback("Command not recognized or no action needed.");
        }
      }
    } catch (error) {
      console.error(error);
      setFeedback("Error processing command.");
    } finally {
      setProcessing(false);
      // clear feedback after 3 seconds
      setTimeout(() => setFeedback(""), 3000);
    }
  };

  const handleToggleListening = () => {
    if (listening) {
      stopListening();
      setListening(false);
    } else {
      setListening(true);
      setTranscript("");
      setFeedback("Listening...");
      startListening(
        handleSpeechResult,
        (error) => {
          setFeedback(error.message);
          setListening(false);
        },
        () => setListening(false)
      );
    }
  };

  return (
    <div className="glass-card flex flex-col items-center justify-center p-8 mt-6 relative overflow-hidden group">
      {/* Decorative gradient blob */}
      <div className={`absolute w-32 h-32 bg-primary/20 blur-3xl rounded-full transition-opacity duration-700
        ${listening || processing ? 'opacity-100 animate-pulse' : 'opacity-0'}`} />
      
      <button
        onClick={handleToggleListening}
        disabled={processing}
        className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center text-3xl shadow-2xl transition-all duration-300
          ${listening 
              ? 'bg-accent shadow-accent/50 scale-110 animate-pulse' 
              : processing
                  ? 'bg-secondary text-white cursor-wait scale-100'
                  : 'bg-primary cursor-pointer hover:bg-primary/90 hover:scale-105'
          }
        `}
      >
        {processing ? <FaRobot className="animate-spin" /> : <FaMicrophone />}
      </button>

      <div className="mt-6 text-center z-10">
        <h4 className="text-xl font-medium text-textMain min-h-[32px]">
          {transcript ? `"${transcript}"` : (listening ? "Speak now..." : "Tap to speak")}
        </h4>
        {feedback && (
          <p className="text-sm mt-2 font-medium text-secondary animate-fade-in-up">
            {feedback}
          </p>
        )}
      </div>
    </div>
  );
};

export default VoiceControl;
