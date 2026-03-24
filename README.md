# 🏠 Smart Room Automation System

Experience the future of home automation with this **Smart Room Automation System**. A professional-grade, high-performance Progressive Web App (PWA) designed to seamlessly bridge the gap between digital interfaces and physical IoT hardware. 

Control your environment through a sleek dashboard, leverage the power of **Google Gemini 1.5 Flash AI** for natural language voice commands, and enjoy native Google Home integration—all powered by a robust ESP32 and Firebase backbone.

---

## ✨ Key Features

- 📱 **Progressive Web App (PWA)**: Fully installable on iOS and Android with a native app-like experience and custom installation prompts.
- 🤖 **Gemini AI Voice Assistant**: Advanced natural language processing that understands complex commands like *"Hey, can you dim the lights?"* or *"Kill the fan, please."*
- 🔗 **Google Home Integration**: Native support via **Sinric Pro**, allowing you to control your room using the Google Home app or Nest smart speakers.
- ⚡ **Real-time Synchronization**: Instant state updates across all clients using Firebase Realtime Database.
- 🎨 **Premium Glassmorphism UI**: A stunning, responsive interface built with Tailwind CSS, featuring Earthy Zen (Light) and Midnight Cyberpunk (Dark) themes.
- 🔌 **Plug-and-Play ESP32**: Minimalist C++ core that handles high-concurrency Firebase streams and physical relay control with ease.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Web Speech API |
| **AI Engine** | Google Gemini 1.5 Flash (via `@google/generative-ai`) |
| **Backend** | Firebase Authentication, Firebase Realtime Database |
| **Hardware** | ESP32 (NodeMCU/DOIT), Relay Modules |
| **Integration** | Sinric Pro (for Google Home/Alexa support) |

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **Arduino IDE** (with ESP32 board support)
- **Firebase Account** (free tier is sufficient)
- **Gemini API Key** (from [Google AI Studio](https://aistudio.google.com/))
- **Sinric Pro Account** (for smart home integration)

### 2. Frontend Setup
1. Clone the repository and navigate to the project directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables. Rename `.env.example` to `.env` and fill in your keys:
   ```env
   VITE_FIREBASE_API_KEY="your_api_key"
   VITE_FIREBASE_AUTH_DOMAIN="your_project_id.firebaseapp.com"
   VITE_FIREBASE_DATABASE_URL="https://your_project_id-default-rtdb.firebaseio.com"
   VITE_GEMINI_API_KEY="your_gemini_api_key"
   ...
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### 3. ESP32 Hardware Setup
1. Open `esp32/esp32.ino` in the Arduino IDE.
2. Install the required libraries via the Library Manager:
   - `Firebase Arduino Client`
   - `SinricPro`
   - `WiFi`
3. Fill in your credentials in `secrets.h` (copy from `secrets.h.example`):
   - WiFi SSID & Password
   - Firebase API Key & Database URL
   - Firebase User Credentials
   - Sinric Pro App Key, Secret, and Device IDs.
4. Upload the code to your ESP32 board.

---

## 🧩 How It Works

### The Architecture
The system operates as a distributed network where the **Firebase Realtime Database** acts as the single source of truth.

1. **The Web Client**: When you toggle a button on the dashboard or use a voice command, the React app updates a boolean value (`true`/`false`) in Firebase.
2. **The AI Engine**: Voice commands are transcribed by the browser's **Web Speech API**. This text is sent to **Gemini 1.5 Flash**, which parses the intent and returns a structured JSON (e.g., `{"device": "light", "action": "on"}`).
3. **The ESP32 Board**: The hardware maintains a constant "Stream" connection to Firebase. The moment a value changes in the database, the ESP32 receives a callback and instantly triggers the corresponding GPIO pin (`4` or `5`) to toggle the physical relay.
4. **The Sinric Pro Tunnel**: Google Home commands are sent via Sinric Pro's cloud-to-cloud integration. The ESP32 listens to these commands, toggles the relay, and then *updates* Firebase so the web dashboard stays in sync.

---

## 🔧 Hardware Wiring

| ESP32 Pin | Component | Target Device |
| :--- | :--- | :--- |
| **GPIO 4** | Relay 1 IN | Main Room Light |
| **GPIO 5** | Relay 2 IN | Ceiling Fan |
| **3.3V / 5V** | VCC | Relay Power Supply |
| **GND** | GND | Common Ground |

---

## 📱 How To Use

1. **Web Dashboard**: Log in with your Firebase credentials. Tap the cards to toggle devices.
2. **Voice Control**: Tap the microphone icon and speak naturally. 
   - *Example*: "Turn off the light," "Is the fan on?", or "Hey, kill the lights."
3. **Google Home**: Use phrases like "Hey Google, turn on the room light" after linking Sinric Pro to your Google Home app.
4. **PWA**: On mobile, open the URL in Chrome (Android) or Safari (iOS). Look for the "Add to Home Screen" banner to install it as a standalone app.

---

## 📂 Project Structure

- `src/components/`: UI components including the Voice Assistant and PWA installer.
- `src/services/`: Core logic for Firebase, Gemini AI, and Voice Recognition.
- `esp32/`: Dedicated Arduino C++ code for the hardware controller.
- `public/`: PWA assets, manifest, and icons.

---

*Made with 💙 by Amith Abey Stephen*
*Powered by Inovus Labs IEDC*
