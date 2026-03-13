/**
 * Service to handle Web Speech API for voice recognition.
 */

// Check if SpeechRecognition is supported
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export const isVoiceSupported = !!SpeechRecognition;

let recognition = null;
if (isVoiceSupported) {
  recognition = new SpeechRecognition();
  recognition.continuous = false; // Stop listening after one phrase
  recognition.lang = 'en-US';
  recognition.interimResults = false;
}

/**
 * Starts listening to voice input and calls onResult with the transcript.
 * @param {function} onResult - Callback receiving the final transcript.
 * @param {function} onError - Callback receiving errors.
 * @param {function} onEnd - Callback called when listening stops.
 */
export const startListening = (onResult, onError, onEnd) => {
  if (!recognition) {
    if (onError) onError(new Error("Voice recognition not supported"));
    return;
  }

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (onResult) onResult(transcript);
  };

  recognition.onerror = (event) => {
    if (onError) onError(new Error(`Voice error: ${event.error}`));
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  try {
    recognition.start();
  } catch (err) {
    // If it's already started, this will catch the error
    console.warn("Speech recognition already started.", err);
  }
};

/**
 * Stop listening manually.
 */
export const stopListening = () => {
  if (recognition) {
    recognition.stop();
  }
};
