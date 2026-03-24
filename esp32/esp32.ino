#include <WiFi.h>
#include <Firebase_ESP_Client.h>

// Provide the token generation process info.
#include "addons/TokenHelper.h"
// Provide the RTDB payload printing info and other helper functions.
#include "secrets.h"
#include "addons/RTDBHelper.h"
#include <SinricPro.h>
#include <SinricProSwitch.h>


// Relay pins
const int lightRelayPin = 4; // GPIO 4 for Light
const int fanRelayPin = 5;   // GPIO 5 for Fan

// Firebase objects
FirebaseData lightStream;
FirebaseData fanStream;
FirebaseAuth auth;
FirebaseConfig config;

// Paths to listen to
const String lightStatusPath = "/SmartRoom/lightStatus";
const String fanStatusPath = "/SmartRoom/fanStatus";

void lightStreamCallback(FirebaseStream data) {
  Serial.printf("Light stream callback: value %s\n", data.stringData().c_str());
  if (data.dataType() == "boolean") {
    bool lightStatus = data.boolData();
    if (lightStatus) {
      digitalWrite(lightRelayPin, HIGH); // Assuming HIGH turns ON
    } else {
      digitalWrite(lightRelayPin, LOW); // Assuming LOW turns OFF
    }
  }
}

void fanStreamCallback(FirebaseStream data) {
  Serial.printf("Fan stream callback: value %s\n", data.stringData().c_str());
  if (data.dataType() == "boolean") {
    bool fanStatus = data.boolData();
    if (fanStatus) {
      digitalWrite(fanRelayPin, HIGH);
    } else {
      digitalWrite(fanRelayPin, LOW);
    }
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

  // Begin Light Stream listening
  if (!Firebase.RTDB.beginStream(&lightStream, lightStatusPath.c_str())) {
    Serial.printf("Light Stream begin error, %s\n", lightStream.errorReason().c_str());
  }
  Firebase.RTDB.setStreamCallback(&lightStream, lightStreamCallback, streamTimeoutCallback);

  // Begin Fan Stream listening
  if (!Firebase.RTDB.beginMultiPathStream(&fanStream, fanStatusPath.c_str())) {
    // Wait, beginStream works best for singular nodes on multiple instances
  }
  if (!Firebase.RTDB.beginStream(&fanStream, fanStatusPath.c_str())) {
    Serial.printf("Fan Stream begin error, %s\n", fanStream.errorReason().c_str());
  }
  Firebase.RTDB.setStreamCallback(&fanStream, fanStreamCallback, streamTimeoutCallback);
  
  Serial.println("Setting up Google Home integration...");
  setupSinricPro();
}

void loop() {
  // Firebase SDK handles concurrent streams in the background
  // We just need to give CPU time to SinricPro to listen for Google Home Commands
  SinricPro.handle();
}
