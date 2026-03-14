# Smart Room Automation System

Welcome to the **Smart Room Automation System** — a completely modern, highly responsive Progressive Web App built to control IoT hardware endpoints (like Lights and Ceiling Fans) over Wi-Fi!

This project allows users to securely log into a web-based dashboard, instantly toggle their hardware by interacting with Firebase's Realtime Database, or invoke the **Google Gemini AI Voice Assistant** to decode natural language queries (e.g. *"Turn on the fan"*) using entirely client-side Web Speech browser APIs.

## 🌟 Key Features

1. **Dual Device Control**: 
   - Dynamically listen to continuous status streams for both a `Main Room Light` and `Ceiling Fan`.
2. **Gemini AI Voice Integration**: 
   - Uses native `Web Speech API` mapping to intercept vocal language queries. 
   - Translates complex commands into direct hardware triggers (On/Off states for fans/lights) via the `@google/generative-ai` SDK.
3. **PWA Mobile Installable**:
   - Packaged with `vite-plugin-pwa` metadata.
   - Triggers native "Add to Homescreen" OS behavior via a custom UI banner so it looks and acts like an app store download.
4. **Relaxing Glassmorphism Aesthetics**: 
   - Configured with Tailwind CSS.
   - Includes a persistent Light/Dark Theme selector.
   - *Light Theme*: Earthy Zen palette.
   - *Dark Theme*: Midnight Cyberpunk palette.
5. **ESP32 Core Integration**:
   - Standalone C++ Arduino codebase included (`esp32/smart_room_esp32.ino`). Connects blindly to the cloud over WiFi and translates all Realtime DB nodes to physical Relay PIN outputs (`GPIO 4` & `GPIO 5`).

---

## 📂 Architecture

### 💻 1. The React Web Application (Root)
Housed in `vite`, structured cleanly for expansion:
- `src/components/`: Reusable interface blocks (`Dashboard`, `Login`, `InstallPWA`, `VoiceControl`, `DeviceCard`, `Footer`).
- `src/services/`: SDK engine pipelines separating UI from logic:
  - `deviceService.js`: Subscribes listeners to Firebase nodes like `SmartRoom/lightStatus`.
  - `voiceService.js`: Initializes browser Web Speech recognition.
  - `geminiService.js`: Feeds transcript prompt payloads into Gemini's LLM returning strict JSON device data.

### 🔌 2. The Embedded IoT Board (`esp32/`)
- Contains the `smart_room_esp32.ino` sketch utilizing `Firebase_ESP_Client`.

---

## 🚀 Setup & Launch Checklist

1. **Install Dependencies**
   Make sure you are in the project root containing `package.json`, then install all Node packages:
   ```bash
   npm install
   ```

2. **Configure Environment Keys** 
   You must duplicate the `.env.example` file and rename it to `.env`. This requires valid Firebase initialization keys AND a Google Gemini SDK API Key.
   ```bash
   VITE_FIREBASE_API_KEY="..."
   VITE_GEMINI_API_KEY="..."
   ```

3. **Start the Web Client**
   Run the Vite development server to launch your web application locally:
   ```bash
   npm run dev
   ```

4. **Flash the ESP32 Hardware**
   - Open `esp32/smart_room_esp32.ino` with the Arduino IDE. 
   - Input your Wi-Fi credentials + Firebase configuration strings at the top of the sketch.
   - Hook up `GPIO 4` to your Light Relay IN and `GPIO 5` to your Fan Relay IN.
   - Compile and Upload to your physical ESP32 board!

---

## 🛠️ How to Add a New Device

Adding a new device (e.g., an AC, a secondary light, or a smart plug) involves three straightforward steps across the stack:

### 1. Update the React Dashboard (`src/components/Dashboard.jsx`)
Add a new state variable and populate a new `<DeviceCard />` component for the device. The realtime listeners will automatically sync with Firebase.
```jsx
const [acStatus, setAcStatus] = useState(false);

useEffect(() => {
  const unsubAc = listenToDeviceStatus("ac", (status) => setAcStatus(status));
  // Don't forget to call unsubAc() in the cleanup return!
}, []);

// Inside the <main> layout:
<DeviceCard 
  name="Air Conditioner"
  status={acStatus}
  iconType="fan" 
  onToggle={() => toggleDevice("ac")}
/>
```

### 2. Update the Gemini AI Prompt (`src/services/geminiService.js`)
Update the internal system prompt instructions so the AI is aware of the new device name and can classify it correctly.
```javascript
const prompt = `
Convert the following sentence into a structured JSON response.
Determine the target device (either "light", "fan", or "ac") and the desired action ("on" or "off").
...
`;
```
*(Also remember to update the fast-tracking bypass strings in `VoiceControl.jsx` if you want simple commands prioritized before Gemini steps in).*

### 3. Update the ESP32 Hardware (`esp32/smart_room_esp32.ino`)
Bind a new GPIO pin and attach an additional Firebase stream listener for your device node.
```cpp
const int acRelayPin = 6; 
const String acStatusPath = "/SmartRoom/acStatus";
FirebaseData acStream;

void acStreamCallback(FirebaseStream data) {
  if (data.dataType() == "boolean") {
    digitalWrite(acRelayPin, data.boolData() ? HIGH : LOW);
  }
}

// In setup():
pinMode(acRelayPin, OUTPUT);
Firebase.RTDB.beginStream(&acStream, acStatusPath.c_str());
Firebase.RTDB.setStreamCallback(&acStream, acStreamCallback, streamTimeoutCallback);
```

---

*Made with 💙 by Amith Abey Stephen*
*For queries or concerns contact: inovuslabs@kjcmt.ac.in*
*Powered by Inovus Labs IEDC*
