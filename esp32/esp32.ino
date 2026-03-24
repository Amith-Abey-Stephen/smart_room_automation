#include <WiFi.h>

// ========== FIREBASE SIZE OPTIMIZATION MACROS ==========
// These macros must come before including Firebase_ESP_Client.h
#define FIREBASE_DISABLE_CLOUD_MESSAGING
#define FIREBASE_DISABLE_CLOUD_STORAGE
#define FIREBASE_DISABLE_FIRESTORE
#define FIREBASE_DISABLE_FUNCTIONS
#define FIREBASE_DISABLE_PSRAM
#define FB_ENABLE_RTDB  // Only enable Realtime Database
// =======================================================

#include <Firebase_ESP_Client.h>
#include "secrets.h"
#include <SinricPro.h>
#include <SinricProSwitch.h>

// Minimal callback since we removed TokenHelper.h
void tokenStatusCallback(TokenInfo info) {
  if (info.status == token_status_error) {
    Serial.printf("Token error code: %d\n", info.error);
  }
}



// Relay pins
const int lightRelayPin = 4; // GPIO 4 for Light
const int fanRelayPin = 5;   // GPIO 5 for Fan

// Firebase objects
FirebaseData stream;
FirebaseAuth auth;
FirebaseConfig config;

// Paths to listen to
const String parentPath = "/SmartRoom";
const String lightStatusPath = "/SmartRoom/lightStatus";
const String fanStatusPath = "/SmartRoom/fanStatus";

void streamCallback(FirebaseStream data) {
  Serial.printf("Stream callback: path %s, value %s\n", data.dataPath().c_str(), data.stringData().c_str());
  
  String path = data.dataPath();
  bool status = data.boolData();

  if (path == "/lightStatus") {
    digitalWrite(lightRelayPin, status ? HIGH : LOW);
  } else if (path == "/fanStatus") {
    digitalWrite(fanRelayPin, status ? HIGH : LOW);
  } else if (path == "/") {
    // This happens on initial connection where we get the whole JSON object
    // We can parse it manually or just ignore it if we initialized states in setup()
  }
}

void streamTimeoutCallback(bool timeout) {
  if (timeout) {
    Serial.println("Stream timeout, resuming...");
  }
}

// ================= SINRIC PRO HANDLERS =================
bool onPowerStateLight(const String &deviceId, bool &state) {
  Serial.printf("[SinricPro] Light turned %s\n", state ? "on" : "off");
  digitalWrite(lightRelayPin, state ? HIGH : LOW);
  
  // Sync state back to Firebase so Dashboard updates instantly!
  FirebaseData fbdo;
  Firebase.RTDB.setBool(&fbdo, lightStatusPath, state);
  return true; // request handled properly
}

bool onPowerStateFan(const String &deviceId, bool &state) {
  Serial.printf("[SinricPro] Fan turned %s\n", state ? "on" : "off");
  digitalWrite(fanRelayPin, state ? HIGH : LOW);
  
  // Sync state back to Firebase so Dashboard updates instantly!
  FirebaseData fbdo;
  Firebase.RTDB.setBool(&fbdo, fanStatusPath, state);
  return true; // request handled properly
}

void setupSinricPro() {
  // Setup Light Switch
  SinricProSwitch& myLight = SinricPro[LIGHT_ID];
  myLight.onPowerState(onPowerStateLight);

  // Setup Fan Switch
  SinricProSwitch& myFan = SinricPro[FAN_ID];
  myFan.onPowerState(onPowerStateFan);

  // Connection callbacks
  SinricPro.onConnected([](){ Serial.printf("[SinricPro] Connected\n"); }); 
  SinricPro.onDisconnected([](){ Serial.printf("[SinricPro] Disconnected\n"); });
   
  // Begin the connection to Sinric Pro Servers
  SinricPro.begin(APP_KEY, APP_SECRET);
}

void setup() {
  Serial.begin(115200);
  
  pinMode(lightRelayPin, OUTPUT);
  pinMode(fanRelayPin, OUTPUT);
  digitalWrite(lightRelayPin, LOW); // Start OFF
  digitalWrite(fanRelayPin, LOW);   // Start OFF

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println();
  Serial.print("Connected with IP: ");
  Serial.println(WiFi.localIP());

  // Assign API key and database URL
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  // Use email and password authentication
  auth.user.email = USER_EMAIL;
  auth.user.password = USER_PASSWORD;

  // Assign callbacks
  config.token_status_callback = tokenStatusCallback; 

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  
  Serial.println("Connecting to Firebase...");

  // Initialize nodes if they don't exist
  FirebaseData fbdo;
  if (!Firebase.RTDB.get(&fbdo, lightStatusPath)) Firebase.RTDB.setBool(&fbdo, lightStatusPath, false);
  if (!Firebase.RTDB.get(&fbdo, fanStatusPath)) Firebase.RTDB.setBool(&fbdo, fanStatusPath, false);

  // Begin Single Stream listening
  if (!Firebase.RTDB.beginStream(&stream, parentPath.c_str())) {
    Serial.printf("Stream begin error, %s\n", stream.errorReason().c_str());
  }
  Firebase.RTDB.setStreamCallback(&stream, streamCallback, streamTimeoutCallback);
  
  Serial.println("Setting up Google Home integration...");
  setupSinricPro();
}

void loop() {
  // Firebase SDK handles concurrent streams in the background
  // We just need to give CPU time to SinricPro to listen for Google Home Commands
  SinricPro.handle();
}
