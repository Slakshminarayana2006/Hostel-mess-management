import React, {
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";

import {
  CameraView,
  useCameraPermissions,
} from "expo-camera";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  useRouter,
} from "expo-router";

import api from "../../services/api";


export default function ScanScreen() {

  const router =
    useRouter();


  const [
    permission,
    requestPermission,
  ] =
    useCameraPermissions();


  const [
    scanned,
    setScanned,
  ] =
    useState(false);


  const handleBarcodeScanned =
    async ({ data }) => {

      if (scanned) {
        return;
      }


      setScanned(true);


      let qrToken = data;


      try {

        const parsedData =
          JSON.parse(data);


        if (parsedData?.token) {

          qrToken =
            parsedData.token;

        }

      } catch (error) {

        qrToken = data;

      }


      qrToken =
        String(qrToken).trim();


      if (!qrToken) {

        setScanned(false);


        Alert.alert(
          "Invalid QR",
          "Unable to read QR token."
        );


        return;

      }


      try {

        const response =
          await api.get(
            "/meal/qr-details",
            {
              params: {
                token: qrToken,
              },
            }
          );


        if (
          !response.data?.success
        ) {

          throw new Error(
            response.data?.message ||
              "Invalid QR code"
          );

        }


        const qr =
          response.data.qr;


        router.push({

          pathname:
            "/student/scan-result",

          params: {

            token:
              qrToken,

            requireMealSelection:
              qr.requireMealSelection === true
                ? "true"
                : "false",

            session:
              qr.session || "",

          },

        });


      } catch (err) {

        console.log(
          "QR validation error:",
          err.response?.data ||
            err.message
        );


        const errorMessage =

          err.response?.data?.message ||

          err.message ||

          "Unable to validate QR code";


        Alert.alert(
          "Invalid QR",
          errorMessage
        );


        setScanned(false);

      }

    };


  if (!permission) {

    return (

      <View style={styles.center}>

        <Text style={styles.loadingText}>
          Checking camera permission...
        </Text>

      </View>

    );

  }


  if (!permission.granted) {

    return (

      <View
        style={
          styles.permissionContainer
        }
      >

        <Ionicons
          name="camera-outline"
          size={70}
          color="#087A57"
        />


        <Text
          style={
            styles.permissionTitle
          }
        >
          Camera Permission
        </Text>


        <Text
          style={
            styles.permissionText
          }
        >
          Camera access is required to scan the mess QR code.
        </Text>


        <TouchableOpacity
          style={
            styles.permissionButton
          }
          onPress={
            requestPermission
          }
        >

          <Text
            style={
              styles.permissionButtonText
            }
          >
            Allow Camera
          </Text>

        </TouchableOpacity>


        <TouchableOpacity
          style={
            styles.backButton
          }
          onPress={() =>
            router.back()
          }
        >

          <Text
            style={
              styles.backText
            }
          >
            Go Back
          </Text>

        </TouchableOpacity>

      </View>

    );

  }


  return (

    <View style={styles.container}>

      <CameraView
        style={
          StyleSheet.absoluteFillObject
        }
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
        onBarcodeScanned={
          scanned
            ? undefined
            : handleBarcodeScanned
        }
      />


      <View style={styles.overlay}>

        <View style={styles.header}>

          <TouchableOpacity
            style={styles.closeButton}
            onPress={() =>
              router.back()
            }
          >

            <Ionicons
              name="arrow-back"
              size={25}
              color="#FFFFFF"
            />

          </TouchableOpacity>


          <Text
            style={styles.headerTitle}
          >
            Scan QR Code
          </Text>


          <View
            style={styles.headerSpace}
          />

        </View>


        <View
          style={styles.scannerArea}
        >

          <View
            style={styles.scannerFrame}
          >

            <View
              style={[
                styles.corner,
                styles.topLeft,
              ]}
            />

            <View
              style={[
                styles.corner,
                styles.topRight,
              ]}
            />

            <View
              style={[
                styles.corner,
                styles.bottomLeft,
              ]}
            />

            <View
              style={[
                styles.corner,
                styles.bottomRight,
              ]}
            />

          </View>


          <Text
            style={styles.instruction}
          >
            Place the mess QR code inside the frame
          </Text>

        </View>


        <View
          style={styles.bottomContainer}
        >

          <Ionicons
            name="qr-code-outline"
            size={30}
            color="#FFFFFF"
          />


          <Text
            style={styles.bottomText}
          >
            Scan the QR displayed at the mess counter
          </Text>


          {scanned && (

            <TouchableOpacity
              style={
                styles.scanAgainButton
              }
              onPress={() =>
                setScanned(false)
              }
            >

              <Text
                style={
                  styles.scanAgainText
                }
              >
                Scan Again
              </Text>

            </TouchableOpacity>

          )}

        </View>

      </View>

    </View>

  );

}


const styles =
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor: "#000000",
    },

    center: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#F7F8FD",
    },

    loadingText: {
      fontSize: 16,
      color: "#343942",
    },

    permissionContainer: {
      flex: 1,
      backgroundColor: "#F7F8FD",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 35,
    },

    permissionTitle: {
      fontSize: 26,
      fontWeight: "800",
      color: "#07162D",
      marginTop: 20,
    },

    permissionText: {
      fontSize: 16,
      lineHeight: 24,
      color: "#5F6570",
      textAlign: "center",
      marginTop: 12,
      marginBottom: 30,
    },

    permissionButton: {
      width: "100%",
      height: 55,
      borderRadius: 14,
      backgroundColor: "#031126",
      alignItems: "center",
      justifyContent: "center",
    },

    permissionButtonText: {
      color: "#FFFFFF",
      fontSize: 17,
      fontWeight: "700",
    },

    backButton: {
      marginTop: 20,
    },

    backText: {
      color: "#087A57",
      fontSize: 16,
      fontWeight: "600",
    },

    overlay: {
      ...StyleSheet.absoluteFillObject,
      justifyContent: "space-between",
    },

    header: {
      height: 110,
      paddingTop: 55,
      paddingHorizontal: 20,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },

    closeButton: {
      width: 45,
      height: 45,
      borderRadius: 23,
      backgroundColor:
        "rgba(0,0,0,0.45)",
      alignItems: "center",
      justifyContent: "center",
    },

    headerTitle: {
      color: "#FFFFFF",
      fontSize: 20,
      fontWeight: "700",
    },

    headerSpace: {
      width: 45,
    },

    scannerArea: {
      alignItems: "center",
      justifyContent: "center",
    },

    scannerFrame: {
      width: 270,
      height: 270,
      position: "relative",
    },

    corner: {
      position: "absolute",
      width: 45,
      height: 45,
      borderColor: "#FFFFFF",
    },

    topLeft: {
      top: 0,
      left: 0,
      borderTopWidth: 4,
      borderLeftWidth: 4,
    },

    topRight: {
      top: 0,
      right: 0,
      borderTopWidth: 4,
      borderRightWidth: 4,
    },

    bottomLeft: {
      bottom: 0,
      left: 0,
      borderBottomWidth: 4,
      borderLeftWidth: 4,
    },

    bottomRight: {
      bottom: 0,
      right: 0,
      borderBottomWidth: 4,
      borderRightWidth: 4,
    },

    instruction: {
      color: "#FFFFFF",
      fontSize: 15,
      textAlign: "center",
      marginTop: 25,
      paddingHorizontal: 30,
    },

    bottomContainer: {
      alignItems: "center",
      paddingHorizontal: 30,
      paddingBottom: 45,
    },

    bottomText: {
      color: "#FFFFFF",
      fontSize: 14,
      textAlign: "center",
      marginTop: 10,
    },

    scanAgainButton: {
      marginTop: 20,
      paddingHorizontal: 25,
      paddingVertical: 12,
      borderRadius: 25,
      backgroundColor: "#087A57",
    },

    scanAgainText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "700",
    },

  });