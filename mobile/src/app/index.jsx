import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ima from "../assets/jntuk-logo.png";

import api from "../services/api";

export default function LoginScreen() {
  const router = useRouter();

  const [rollNo, setRollNo] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!rollNo.trim() || !password) {
      Alert.alert(
        "Missing Details",
        "Please enter your roll number and password."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/student/login", {
        rollNo: rollNo.trim().toUpperCase(),
        password,
      });

      if (response.data.success) {
        const { token, student } = response.data;

        await AsyncStorage.setItem("token", token);
        await AsyncStorage.setItem("role", "student");

        if (student) {
          await AsyncStorage.setItem(
            "student",
            JSON.stringify(student)
          );
        }

        router.replace("/student/dashboard");
      }
    } catch (error) {
      console.log(
        "Student Login Error:",
        error.response?.data || error.message
      );

      Alert.alert(
        "Login Failed",
        error.response?.data?.message ||
          "Unable to login. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Image
              source={ima}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Heading */}
        <Text style={styles.title}>Welcome Back</Text>

        <Text style={styles.subtitle}>
          Sign in to manage your mess{"\n"}
          attendance and meals.
        </Text>

        {/* Login Card */}
        <View style={styles.card}>
          {/* Roll Number */}
          <Text style={styles.label}>ROLL NUMBER</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="id-card-outline"
              size={24}
              color="#737781"
              style={styles.inputIcon}
            />

            <TextInput
              style={styles.input}
              placeholder="e.g. 2021CS10"
              placeholderTextColor="#b8bbc3"
              value={rollNo}
              onChangeText={setRollNo}
              autoCapitalize="characters"
              autoCorrect={false}
            />
          </View>

          {/* Password */}
          <Text style={[styles.label, styles.passwordLabel]}>
            PASSWORD
          </Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={25}
              color="#737781"
              style={styles.inputIcon}
            />

            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#b8bbc3"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />

            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeButton}
            >
              <Ionicons
                name={
                  showPassword
                    ? "eye-outline"
                    : "eye-off-outline"
                }
                size={24}
                color="#737781"
              />
            </TouchableOpacity>
          </View>

          {/* Forgot Password */}
          {/* <TouchableOpacity
            style={styles.forgotContainer}
            onPress={() =>
              Alert.alert(
                "Forgot Password",
                "Please contact the mess administrator to reset your password."
              )
            }
          >
            <Text style={styles.forgotText}>
              Forgot Password?
            </Text>
          </TouchableOpacity> */}

          {/* Login Button */}
          <TouchableOpacity
            style={[
              styles.loginButton,
              loading && styles.loginButtonDisabled,
            ]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator
                color="#ffffff"
                size="small"
              />
            ) : (
              <>
                <Text style={styles.loginButtonText}>
                  Login securely
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={24}
                  color="#ffffff"
                />
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F8FD",
  },

  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    paddingTop: 35,
    paddingBottom: 30,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 25,
  },

  logoCircle: {
    width: 125,
    height: 125,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,

    elevation: 5,

    borderWidth: 1,
    borderColor: "#EDF0F5",
  },

  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#07162D",
    textAlign: "center",
    letterSpacing: -0.8,
  },

  subtitle: {
    marginTop: 12,
    fontSize: 17,
    lineHeight: 25,
    color: "#343942",
    textAlign: "center",
    fontWeight: "400",
  },

  card: {
    width: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    marginTop: 30,
    paddingHorizontal: 24,
    paddingTop: 25,
    paddingBottom: 25,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,

    elevation: 4,

    borderWidth: 1,
    borderColor: "#E9E9ED",
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#343943",
    letterSpacing: 0.7,
    marginBottom: 10,
  },

  passwordLabel: {
    marginTop: 25,
  },

  inputContainer: {
    height: 68,
    borderWidth: 2,
    borderColor: "#DFE1E8",
    backgroundColor: "#F9FAFF",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
  },

  inputIcon: {
    marginLeft: 20,
    marginRight: 14,
  },

  input: {
    flex: 1,
    height: "100%",
    fontSize: 17,
    color: "#20242C",
    paddingRight: 10,
  },

  eyeButton: {
    paddingHorizontal: 16,
    height: "100%",
    justifyContent: "center",
  },

  forgotContainer: {
    alignItems: "flex-end",
    marginTop: 14,
    marginBottom: 24,
  },

  forgotText: {
    fontSize: 16,
    color: "#111318",
    fontWeight: "500",
  },

  loginButton: {
    height: 68,
    borderRadius: 12,
    backgroundColor: "#031126",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    
    elevation: 5,
    marginTop: 24,
  },

  loginButtonDisabled: {
    opacity: 0.7,
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginRight: 12,
  },

  logoImage: {
  width: 105,
  height: 105,
},
});