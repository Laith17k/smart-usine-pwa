/**
 * Smart Usine - Arduino Mega Sketch
 *
 * Ce sketch permet de contrôler des LEDs, moteurs et capteurs
 * via communication série avec le serveur Node.js
 *
 * Commandes acceptées (JSON):
 * - {"type":"light","id":1,"value":255}
 * - {"type":"motor","id":1,"value":180}
 * - {"type":"sensor","id":"temperature","action":"read"}
 */

#include <ArduinoJson.h>
#include <Adafruit_PWMServoDriver.h>
#include <DHT.h>

// Configuration PCA9685 pour contrôle PWM des LEDs
Adafruit_PWMServoDriver pwm = Adafruit_PWMServoDriver(0x40);

// Configuration capteurs
#define DHT_PIN 2
#define DHT_TYPE DHT22
DHT dht(DHT_PIN, DHT_TYPE);

// Configuration pins moteurs
#define MOTOR1_PIN1 3
#define MOTOR1_PIN2 4
#define MOTOR1_ENABLE 5

#define MOTOR2_PIN1 6
#define MOTOR2_PIN2 7
#define MOTOR2_ENABLE 8

// Configuration capteur de courant
#define CURRENT_SENSOR_PIN A0

// Variables globales
unsigned long lastSensorRead = 0;
const unsigned long SENSOR_INTERVAL = 5000; // Lecture capteurs toutes les 5s

void setup() {
  Serial.begin(115200);

  // Initialiser PCA9685
  pwm.begin();
  pwm.setPWMFreq(1000); // Fréquence 1kHz pour LEDs

  // Initialiser DHT
  dht.begin();

  // Initialiser pins moteurs
  pinMode(MOTOR1_PIN1, OUTPUT);
  pinMode(MOTOR1_PIN2, OUTPUT);
  pinMode(MOTOR1_ENABLE, OUTPUT);
  pinMode(MOTOR2_PIN1, OUTPUT);
  pinMode(MOTOR2_PIN2, OUTPUT);
  pinMode(MOTOR2_ENABLE, OUTPUT);

  // Message de démarrage
  sendStatus("ready", "Arduino initialized");
}

void loop() {
  // Lire les commandes série
  if (Serial.available() > 0) {
    handleSerialCommand();
  }

  // Lecture périodique des capteurs
  if (millis() - lastSensorRead >= SENSOR_INTERVAL) {
    readAndSendSensors();
    lastSensorRead = millis();
  }
}

void handleSerialCommand() {
  StaticJsonDocument<256> doc;
  DeserializationError error = deserializeJson(doc, Serial);

  if (error) {
    sendError("Invalid JSON");
    return;
  }

  const char* type = doc["type"];

  if (strcmp(type, "light") == 0) {
    handleLightCommand(doc);
  }
  else if (strcmp(type, "motor") == 0) {
    handleMotorCommand(doc);
  }
  else if (strcmp(type, "sensor") == 0) {
    handleSensorCommand(doc);
  }
  else {
    sendError("Unknown command type");
  }
}

void handleLightCommand(JsonDocument& doc) {
  int id = doc["id"];
  int value = doc["value"];

  // Validation
  if (id < 0 || id > 15) {
    sendError("Invalid light ID (0-15)");
    return;
  }

  // Limiter la valeur entre 0 et 255
  value = constrain(value, 0, 255);

  // Convertir 0-255 vers 0-4095 pour PCA9685
  int pwmValue = map(value, 0, 255, 0, 4095);

  // Envoyer au PCA9685
  pwm.setPWM(id, 0, pwmValue);

  // Confirmer
  StaticJsonDocument<128> response;
  response["type"] = "light_ack";
  response["id"] = id;
  response["value"] = value;
  serializeJson(response, Serial);
  Serial.println();
}

void handleMotorCommand(JsonDocument& doc) {
  int id = doc["id"];
  int value = doc["value"];

  value = constrain(value, 0, 255);

  if (id == 1) {
    // Moteur 1
    if (value > 0) {
      digitalWrite(MOTOR1_PIN1, HIGH);
      digitalWrite(MOTOR1_PIN2, LOW);
      analogWrite(MOTOR1_ENABLE, value);
    } else {
      digitalWrite(MOTOR1_PIN1, LOW);
      digitalWrite(MOTOR1_PIN2, LOW);
      analogWrite(MOTOR1_ENABLE, 0);
    }
  }
  else if (id == 2) {
    // Moteur 2
    if (value > 0) {
      digitalWrite(MOTOR2_PIN1, HIGH);
      digitalWrite(MOTOR2_PIN2, LOW);
      analogWrite(MOTOR2_ENABLE, value);
    } else {
      digitalWrite(MOTOR2_PIN1, LOW);
      digitalWrite(MOTOR2_PIN2, LOW);
      analogWrite(MOTOR2_ENABLE, 0);
    }
  }

  // Confirmer
  StaticJsonDocument<128> response;
  response["type"] = "motor_ack";
  response["id"] = id;
  response["value"] = value;
  serializeJson(response, Serial);
  Serial.println();
}

void handleSensorCommand(JsonDocument& doc) {
  const char* sensorType = doc["id"];

  if (strcmp(sensorType, "temperature") == 0) {
    float temp = dht.readTemperature();
    sendSensorData("temperature", temp, "°C");
  }
  else if (strcmp(sensorType, "humidity") == 0) {
    float humidity = dht.readHumidity();
    sendSensorData("humidity", humidity, "%");
  }
  else if (strcmp(sensorType, "current") == 0) {
    float current = readCurrent();
    sendSensorData("current", current, "A");
  }
}

void readAndSendSensors() {
  // Température
  float temp = dht.readTemperature();
  if (!isnan(temp)) {
    sendSensorData("temperature", temp, "°C");
  }

  // Humidité
  float humidity = dht.readHumidity();
  if (!isnan(humidity)) {
    sendSensorData("humidity", humidity, "%");
  }

  // Courant
  float current = readCurrent();
  sendSensorData("current", current, "A");

  // Voltage (simulé - 220V standard)
  sendSensorData("voltage", 220.0 + random(-5, 5), "V");
}

float readCurrent() {
  // Lecture capteur ACS712 (5A)
  int sensorValue = analogRead(CURRENT_SENSOR_PIN);

  // Conversion (ajuster selon votre capteur)
  // ACS712-5A: 185 mV/A, 2.5V = 0A
  float voltage = (sensorValue / 1024.0) * 5.0;
  float current = (voltage - 2.5) / 0.185;

  return abs(current);
}

void sendSensorData(const char* sensor, float value, const char* unit) {
  StaticJsonDocument<128> doc;
  doc["type"] = "sensor";
  doc["sensor"] = sensor;
  doc["value"] = value;
  doc["unit"] = unit;
  doc["timestamp"] = millis();

  serializeJson(doc, Serial);
  Serial.println();
}

void sendStatus(const char* status, const char* message) {
  StaticJsonDocument<128> doc;
  doc["type"] = "status";
  doc["status"] = status;
  doc["message"] = message;

  serializeJson(doc, Serial);
  Serial.println();
}

void sendError(const char* message) {
  StaticJsonDocument<128> doc;
  doc["type"] = "error";
  doc["message"] = message;

  serializeJson(doc, Serial);
  Serial.println();
}
