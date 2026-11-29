import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import api from "../../services/api";


export default function ScanResultScreen() {

  const router =
    useRouter();


  const {
    token,
    requireMealSelection,
    session,
  } =
    useLocalSearchParams();


  const [
    loading,
    setLoading,
  ] =
    useState(false);


  const [
    checkingAttendance,
    setCheckingAttendance,
  ] =
    useState(true);


  const [
    attendance,
    setAttendance,
  ] =
    useState(null);


  const [
    error,
    setError,
  ] =
    useState("");


  const [
    selectedMeal,
    setSelectedMeal,
  ] =
    useState("");


  const [
    alreadyMarked,
    setAlreadyMarked,
  ] =
    useState(false);


  const qrToken =
    Array.isArray(token)
      ? token[0]
      : token;


  const mealSelectionRequired =
    String(requireMealSelection) ===
    "true";


  useEffect(() => {

    checkExistingAttendance();

  }, []);


  async function checkExistingAttendance() {

    if (!qrToken) {

      setCheckingAttendance(false);

      setError(
        "No QR token was received."
      );

      return;

    }


    try {

      setCheckingAttendance(true);

      setError("");


      const response =
        await api.get(
          "/attendance/check",
          {
            params: {
              token:
                String(qrToken).trim(),
            },
          }
        );


      if (
        response.data?.alreadyMarked === true
      ) {

        setAlreadyMarked(true);

        setAttendance(
          response.data.attendance || null
        );

      } else {

        setAlreadyMarked(false);

      }

    } catch (err) {

      console.log(
        "Attendance check error:",
        err.response?.data ||
        err.message
      );

      setAlreadyMarked(false);

    } finally {

      setCheckingAttendance(false);

    }

  }


  async function handleConfirmAttendance() {

    if (alreadyMarked) {

      Alert.alert(
        "Already Marked",
        "Attendance has already been marked for this meal session."
      );

      return;

    }


    if (!qrToken) {

      Alert.alert(
        "Invalid QR",
        "No QR token was received."
      );

      return;

    }


    if (
      mealSelectionRequired &&
      !selectedMeal
    ) {

      Alert.alert(
        "Select Meal",
        "Please select Veg or Non-Veg."
      );

      return;

    }


    try {

      setLoading(true);

      setError("");


      const payload = {

        token:
          String(qrToken).trim(),

      };


      if (
        mealSelectionRequired &&
        selectedMeal
      ) {

        payload.selectedMeal =
          selectedMeal;

      }


      const response =
        await api.post(
          "/meal/scan",
          payload
        );


      if (
        !response.data?.success
      ) {

        throw new Error(
          response.data?.message ||
          "Unable to register meal attendance"
        );

      }


      setAttendance(
        response.data.attendance
      );


      setAlreadyMarked(false);


      Alert.alert(
        "Success",
        response.data.message ||
        "Meal registered successfully"
      );


    } catch (err) {

      const errorMessage =

        err.response?.data?.message ||

        err.message ||

        "Unable to register meal attendance";


      const message =
        String(errorMessage).toLowerCase();


      const duplicateAttendance =

        err.response?.data?.alreadyMarked === true ||

        message.includes("already marked") ||

        message.includes("already scanned") ||

        message.includes("already registered") ||

        message.includes("attendance already") ||

        message.includes("duplicate");


      if (duplicateAttendance) {

        setAlreadyMarked(true);

        setAttendance(
          err.response?.data?.attendance ||
          null
        );

        setError("");


        Alert.alert(
          "Already Marked",
          errorMessage
        );

      } else {

        setError(
          errorMessage
        );


        Alert.alert(
          "Attendance Failed",
          errorMessage
        );

      }

    } finally {

      setLoading(false);

    }

  }


  const attendanceConfirmed =
    attendance !== null;


  const confirmedMealType =

    attendance?.mealType ||

    selectedMeal;


  if (checkingAttendance) {

    return (

      <View
        style={styles.loadingScreen}
      >

        <ActivityIndicator
          size="large"
          color="#087A57"
        />

        <Text
          style={styles.loadingText}
        >
          Checking attendance...
        </Text>

      </View>

    );

  }


  return (

    <ScrollView
      contentContainerStyle={
        styles.scrollContainer
      }
    >

      <View style={styles.container}>

        <View style={styles.card}>


          <View
            style={[

              styles.iconContainer,

              alreadyMarked &&
                styles.alreadyMarkedIcon,

              attendanceConfirmed &&
              !alreadyMarked &&
                styles.confirmedIcon,

            ]}
          >

            <Ionicons

              name={
                alreadyMarked
                  ? "close"
                  : attendanceConfirmed
                  ? "checkmark"
                  : "qr-code-outline"
              }

              size={55}

              color={
                alreadyMarked
                  ? "#D64545"
                  : "#087A57"
              }

            />

          </View>


          <Text style={styles.title}>

            {
              alreadyMarked
                ? "Already Marked"
                : attendanceConfirmed
                ? "Meal Registered"
                : "QR Code Scanned"
            }

          </Text>


          <Text style={styles.subtitle}>

            {
              alreadyMarked

                ? "You have already marked attendance for this meal session."

                : attendanceConfirmed

                ? "Your meal attendance has been successfully registered."

                : mealSelectionRequired

                ? "Select your meal preference and confirm attendance."

                : "Confirm your meal attendance."
            }

          </Text>


          {
            session ? (

              <View
                style={styles.sessionBox}
              >

                <Ionicons
                  name="restaurant-outline"
                  size={22}
                  color="#087A57"
                />

                <View
                  style={styles.sessionTextBox}
                >

                  <Text
                    style={styles.sessionLabel}
                  >
                    MEAL SESSION
                  </Text>

                  <Text
                    style={styles.sessionValue}
                  >
                    {formatSession(session)}
                  </Text>

                </View>

              </View>

            ) : null
          }


          {
            error ? (

              <View
                style={styles.errorBox}
              >

                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color="#D64545"
                />

                <Text
                  style={styles.errorText}
                >
                  {error}
                </Text>

              </View>

            ) : null
          }


          {
            alreadyMarked && (

              <View
                style={styles.alreadyMarkedBox}
              >

                <Ionicons
                  name="close-circle-outline"
                  size={22}
                  color="#D64545"
                />

                <Text
                  style={styles.alreadyMarkedText}
                >
                  Attendance is already registered for this session.
                </Text>

              </View>

            )
          }


          {
            !attendanceConfirmed &&
            !alreadyMarked &&
            mealSelectionRequired && (

              <View
                style={styles.mealSelectionBox}
              >

                <Text
                  style={styles.mealSelectionLabel}
                >
                  Select Your Meal
                </Text>


                <TouchableOpacity

                  style={[

                    styles.mealOption,

                    selectedMeal === "VEG" &&
                      styles.selectedVeg,

                  ]}

                  onPress={() =>
                    setSelectedMeal("VEG")
                  }

                  activeOpacity={0.8}

                >

                  <View
                    style={styles.mealIcon}
                  >

                    <Ionicons
                      name="leaf-outline"
                      size={26}
                      color="#087A57"
                    />

                  </View>


                  <Text
                    style={styles.mealOptionText}
                  >
                    Veg
                  </Text>


                  {
                    selectedMeal === "VEG" && (

                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="#087A57"
                      />

                    )
                  }

                </TouchableOpacity>


                <TouchableOpacity

                  style={[

                    styles.mealOption,

                    selectedMeal ===
                      "NON_VEG" &&
                      styles.selectedNonVeg,

                  ]}

                  onPress={() =>
                    setSelectedMeal(
                      "NON_VEG"
                    )
                  }

                  activeOpacity={0.8}

                >

                  <View
                    style={styles.mealIcon}
                  >

                    <Ionicons
                      name="restaurant-outline"
                      size={26}
                      color="#D64545"
                    />

                  </View>


                  <Text
                    style={styles.mealOptionText}
                  >
                    Non-Veg
                  </Text>


                  {
                    selectedMeal ===
                    "NON_VEG" && (

                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color="#D64545"
                      />

                    )
                  }

                </TouchableOpacity>

              </View>

            )
          }


          {
            attendanceConfirmed &&
            !alreadyMarked &&
            confirmedMealType ? (

              <View
                style={styles.servingBox}
              >

                <Ionicons

                  name={
                    confirmedMealType ===
                    "NON_VEG"
                      ? "restaurant"
                      : "leaf"
                  }

                  size={35}

                  color={
                    confirmedMealType ===
                    "NON_VEG"
                      ? "#D64545"
                      : "#087A57"
                  }

                />


                <View
                  style={styles.servingTextBox}
                >

                  <Text
                    style={styles.servingLabel}
                  >
                    SERVE ON PLATE
                  </Text>


                  <Text
                    style={[

                      styles.servingMeal,

                      confirmedMealType ===
                        "NON_VEG" &&
                        styles.nonVegText,

                    ]}
                  >

                    {
                      confirmedMealType ===
                      "NON_VEG"
                        ? "NON-VEG"
                        : "VEG"
                    }

                  </Text>

                </View>

              </View>

            ) : null
          }


          {
            attendanceConfirmed &&
            attendance?.scanTime ? (

              <View
                style={
                  styles.registeredBox
                }
              >

                <Text
                  style={
                    styles.registeredLabel
                  }
                >
                  REGISTERED
                </Text>


                <Text
                  style={
                    styles.registeredValue
                  }
                >
                  {
                    formatDateTime(
                      attendance.scanTime
                    )
                  }
                </Text>

              </View>

            ) : null
          }


          {
            !attendanceConfirmed &&
            !alreadyMarked && (

              <TouchableOpacity

                style={[

                  styles.confirmButton,

                  loading &&
                    styles.disabledButton,

                ]}

                onPress={
                  handleConfirmAttendance
                }

                disabled={loading}

              >

                {
                  loading ? (

                    <ActivityIndicator
                      color="#FFFFFF"
                    />

                  ) : (

                    <>

                      <Text
                        style={
                          styles.confirmText
                        }
                      >
                        Confirm Attendance
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={22}
                        color="#FFFFFF"
                      />

                    </>

                  )
                }

              </TouchableOpacity>

            )
          }


          {/* GO BACK BUTTON */}

          <TouchableOpacity

            style={[
              styles.goBackButton,

              loading &&
                styles.disabledButton,

            ]}

            onPress={() =>
              router.back()
            }

            disabled={loading}

          >

            <Ionicons
              name="arrow-back-outline"
              size={21}
              color="#087A57"
            />

            <Text
              style={
                styles.goBackText
              }
            >
              Go Back
            </Text>

          </TouchableOpacity>


        </View>

      </View>

    </ScrollView>

  );

}


function formatSession(value) {

  if (!value) {
    return "";
  }


  return String(value)

    .replace(
      /_/g,
      " "
    )

    .replace(
      /\b\w/g,
      letter =>
        letter.toUpperCase()
    );

}


function formatDateTime(value) {

  const date =
    new Date(value);


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {

    return "-";

  }


  return date.toLocaleString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

}


const styles =
  StyleSheet.create({

    scrollContainer: {
      flexGrow: 1,
    },

    container: {
      flex: 1,
      backgroundColor: "#F7F8FD",
      justifyContent: "center",
      alignItems: "center",
      padding: 22,
    },

    loadingScreen: {
      flex: 1,
      backgroundColor: "#F7F8FD",
      alignItems: "center",
      justifyContent: "center",
    },

    loadingText: {
      marginTop: 15,
      fontSize: 15,
      color: "#68707C",
    },

    card: {
      width: "100%",
      maxWidth: 500,
      backgroundColor: "#FFFFFF",
      borderRadius: 26,
      padding: 28,
      alignItems: "center",
      borderWidth: 1,
      borderColor: "#E8E9EE",
      elevation: 4,
    },

    iconContainer: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: "#E8F5F0",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 20,
    },

    confirmedIcon: {
      backgroundColor: "#DDF5EA",
    },

    alreadyMarkedIcon: {
      backgroundColor: "#FFF0F0",
    },

    title: {
      fontSize: 27,
      fontWeight: "800",
      color: "#07162D",
      textAlign: "center",
    },

    subtitle: {
      fontSize: 15,
      color: "#68707C",
      textAlign: "center",
      marginTop: 10,
      lineHeight: 22,
    },

    sessionBox: {
      width: "100%",
      marginTop: 20,
      padding: 14,
      borderRadius: 14,
      backgroundColor: "#EEF5F2",
      flexDirection: "row",
      alignItems: "center",
    },

    sessionTextBox: {
      marginLeft: 12,
    },

    sessionLabel: {
      fontSize: 10,
      fontWeight: "800",
      color: "#68707C",
      letterSpacing: 1,
    },

    sessionValue: {
      marginTop: 4,
      fontSize: 15,
      fontWeight: "700",
      color: "#07162D",
    },

    errorBox: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#FDE8E8",
      padding: 14,
      borderRadius: 12,
      marginTop: 18,
    },

    errorText: {
      flex: 1,
      marginLeft: 8,
      color: "#D64545",
      fontSize: 13,
    },

    alreadyMarkedBox: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#FFF0F0",
      padding: 14,
      borderRadius: 12,
      marginTop: 20,
      borderWidth: 1,
      borderColor: "#F3C2C2",
    },

    alreadyMarkedText: {
      flex: 1,
      marginLeft: 8,
      color: "#D64545",
      fontSize: 13,
      fontWeight: "600",
    },

    mealSelectionBox: {
      width: "100%",
      marginTop: 22,
    },

    mealSelectionLabel: {
      fontSize: 15,
      fontWeight: "700",
      color: "#07162D",
      marginBottom: 12,
    },

    mealOption: {
      width: "100%",
      minHeight: 65,
      borderWidth: 1,
      borderColor: "#E2E5EB",
      borderRadius: 14,
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#FFFFFF",
      marginBottom: 12,
    },

    selectedVeg: {
      borderColor: "#087A57",
      backgroundColor: "#E8F5F0",
    },

    selectedNonVeg: {
      borderColor: "#D64545",
      backgroundColor: "#FFF1F1",
    },

    mealIcon: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: "#F7F8FD",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
    },

    mealOptionText: {
      flex: 1,
      fontSize: 16,
      fontWeight: "700",
      color: "#07162D",
    },

    servingBox: {
      width: "100%",
      marginTop: 22,
      padding: 18,
      borderRadius: 16,
      backgroundColor: "#E8F5F0",
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: "#B9E3D2",
    },

    servingTextBox: {
      marginLeft: 15,
    },

    servingLabel: {
      fontSize: 11,
      fontWeight: "800",
      color: "#087A57",
      letterSpacing: 1,
    },

    servingMeal: {
      marginTop: 5,
      fontSize: 24,
      fontWeight: "900",
      color: "#087A57",
    },

    nonVegText: {
      color: "#D64545",
    },

    registeredBox: {
      width: "100%",
      marginTop: 14,
      padding: 14,
      borderRadius: 12,
      backgroundColor: "#F7F8FD",
    },

    registeredLabel: {
      fontSize: 10,
      fontWeight: "800",
      color: "#68707C",
      letterSpacing: 1,
    },

    registeredValue: {
      marginTop: 5,
      fontSize: 14,
      fontWeight: "700",
      color: "#07162D",
    },

    confirmButton: {
      width: "100%",
      height: 62,
      backgroundColor: "#031126",
      borderRadius: 13,
      marginTop: 25,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },

    disabledButton: {
      opacity: 0.65,
    },

    confirmText: {
      color: "#FFFFFF",
      fontSize: 17,
      fontWeight: "700",
      marginRight: 12,
    },

    goBackButton: {
      marginTop: 18,
      paddingVertical: 10,
      paddingHorizontal: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },

    goBackText: {
      color: "#087A57",
      fontSize: 16,
      fontWeight: "700",
      marginLeft: 7,
    },

  });