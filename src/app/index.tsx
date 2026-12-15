
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

const BACKEND_URL = "http://192.168.43.179:5000";

export default function HomeScreen() {
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const [photo, setPhoto] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  // Capture image
  const captureImage = async () => {
    try {
      if (!cameraRef.current) {
        setDescription("Camera is not ready. Please try again.");
        return;
      }

      const picture = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.6,
      });

      if (picture?.uri && picture.base64) {
        setPhoto(picture.uri);
        setBase64Image(picture.base64);
        setDescription("");
      } else {
        setDescription("Image capture failed. Please try again.");
      }
    } catch (error: any) {
      console.log("Capture Error:", error);
      setDescription("Unable to capture image: " + error.message);
    }
  };

  // Analyze image using Gemini AI
  const analyzeImage = async () => {
    if (loading) return;

    if (!base64Image) {
      setDescription("Please capture an image first.");
      return;
    }

    setLoading(true);
    setDescription("Connecting to Gemini AI... Please wait.");

    try {
      console.log("Sending image to backend...");

      const response = await fetch(
        `${BACKEND_URL}/analyze-image`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image: base64Image,
            mimeType: "image/jpeg",
          }),
        }
      );

      console.log("Backend Status:", response.status);

      const data = await response.json();

      console.log("Backend Response:", data);

      if (!response.ok) {
        throw new Error(data.error || "AI analysis failed");
      }

      if (data.description) {
        setDescription(data.description);
      } else {
        setDescription("Gemini AI returned an empty description.");
      }
    } catch (error: any) {
      console.log("AI Analysis Error:", error);

      setDescription(
        "AI Analysis Failed!\n\nError: " +
          (error.message || "Unknown error") +
          "\n\nCheck your backend terminal."
      );
    } finally {
      setLoading(false);
    }
  };

  // Camera permission
  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>PathLens AI</Text>

        <Text style={styles.subtitle}>
          Camera permission is required.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.logo}>👁️ PathLens AI</Text>

      <Text style={styles.title}>
        Smart Vision Assistant
      </Text>

      <Text style={styles.subtitle}>
        See the world with AI voice assistance
      </Text>

      {/* Camera or captured image */}
      {photo ? (
        <Image
          source={{ uri: photo }}
          style={styles.preview}
        />
      ) : (
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
        />
      )}

      {/* Capture and Analyze buttons */}
      {!photo ? (
        <TouchableOpacity
          style={styles.button}
          onPress={captureImage}
        >
          <Text style={styles.buttonText}>
            📸 Capture Image
          </Text>
        </TouchableOpacity>
      ) : (
        <>
          <TouchableOpacity
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            onPress={analyzeImage}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading
                ? "Analyzing Image..."
                : "🔍 Analyze with AI"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            disabled={loading}
            onPress={() => {
              setPhoto(null);
              setBase64Image(null);
              setDescription("");
            }}
          >
            <Text style={styles.buttonText}>
              Retake Image
            </Text>
          </TouchableOpacity>
        </>
      )}

      {/* Loading indicator */}
      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator
            size="large"
            color="#00D9FF"
          />

          <Text style={styles.loadingText}>
            Gemini AI is analyzing your image...
          </Text>
        </View>
      )}

      {/* AI result or error */}
      {description !== "" && (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>
            AI Description
          </Text>

          <Text style={styles.resultText}>
            {description}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#050816",
    alignItems: "center",
    padding: 20,
  },

  logo: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#00D9FF",
    marginTop: 25,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 15,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: "#AAB7CF",
    marginTop: 10,
    marginBottom: 20,
    textAlign: "center",
  },

  camera: {
    width: "100%",
    height: 350,
    borderRadius: 20,
    overflow: "hidden",
  },

  preview: {
    width: "100%",
    height: 350,
    borderRadius: 20,
    resizeMode: "cover",
  },

  button: {
    backgroundColor: "#00D9FF",
    padding: 16,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
    marginTop: 20,
  },

  disabledButton: {
    opacity: 0.6,
  },

  secondaryButton: {
    backgroundColor: "#A855F7",
    padding: 16,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
    marginTop: 12,
  },

  buttonText: {
    color: "#050816",
    fontWeight: "bold",
    fontSize: 16,
  },

  loadingBox: {
    alignItems: "center",
    marginTop: 20,
  },

  loadingText: {
    color: "#00D9FF",
    fontSize: 15,
    marginTop: 12,
    textAlign: "center",
  },

  resultBox: {
    backgroundColor: "#111827",
    padding: 18,
    borderRadius: 15,
    width: "100%",
    marginTop: 20,
    marginBottom: 30,
  },

  resultTitle: {
    color: "#00D9FF",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },

  resultText: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 24,
  },
});

