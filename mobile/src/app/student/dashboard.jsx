import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";


export default function StudentDashboard() {

  const router = useRouter();

  const [student, setStudent] =
    useState(null);

  const [loading, setLoading] =
    useState(true);


  useEffect(() => {

    loadStudent();

  }, []);


  const loadStudent = async () => {

    try {

      const storedStudent =
        await AsyncStorage.getItem(
          "student"
        );


      if (storedStudent) {

        setStudent(
          JSON.parse(storedStudent)
        );

      }

    } catch (error) {

      console.log(
        "Student loading error:",
        error
      );

    } finally {

      setLoading(false);

    }

  };


  const handleLogout = async () => {

    try {

      console.log(
        "Logout button clicked"
      );


      await AsyncStorage.clear();


      console.log(
        "Storage cleared"
      );


      router.replace("/");


    } catch (error) {

      console.log(
        "Logout error:",
        error
      );


      Alert.alert(
        "Error",
        "Unable to logout. Please try again."
      );

    }

  };


  if (loading) {

    return (

      <View
        style={
          styles.loadingContainer
        }
      >

        <ActivityIndicator
          size="large"
          color="#087A57"
        />

      </View>

    );

  }


  const studentName =

    student?.name ||

    student?.fullName ||

    "Student";


  const rollNumber =

    student?.rollNo ||

    student?.rollNumber ||

    "—";


  return (

    <View
      style={styles.screen}
    >

      <ScrollView

        showsVerticalScrollIndicator={
          false
        }

        contentContainerStyle={
          styles.content
        }

      >


        {/* HEADER */}

        <View
          style={styles.header}
        >

          <View>

            <Text
              style={styles.smallText}
            >
              HOSTEL MESS
            </Text>


            <Text
              style={styles.heading}
            >
              Dashboard
            </Text>

          </View>


          {/* PROFILE */}

          <TouchableOpacity

            style={
              styles.profileButton
            }

            onPress={() =>
              router.push(
                "/student/profile"
              )
            }

            activeOpacity={0.7}

          >

            <Ionicons
              name="person-outline"
              size={24}
              color="#07162D"
            />

          </TouchableOpacity>

        </View>


        {/* WELCOME CARD */}

        <View
          style={styles.welcomeCard}
        >

          <View
            style={styles.welcomeInfo}
          >

            <Text
              style={styles.welcomeText}
            >
              Welcome back 👋
            </Text>


            <Text
              style={styles.studentName}
            >
              {studentName}
            </Text>


            <Text
              style={styles.rollText}
            >
              Roll No: {rollNumber}
            </Text>

          </View>


          <View
            style={styles.studentIcon}
          >

            <Ionicons
              name="person"
              size={32}
              color="#087A57"
            />

          </View>

        </View>


        {/* QUICK ACTIONS */}

        <Text
          style={styles.sectionTitle}
        >
          Quick Actions
        </Text>


        <View
          style={styles.actionGrid}
        >


          {/* SCAN QR */}

          <TouchableOpacity

            style={
              styles.actionCard
            }

            onPress={() =>
              router.push(
                "/student/scan"
              )
            }

            activeOpacity={0.8}

          >

            <View
              style={styles.actionIcon}
            >

              <Ionicons
                name="qr-code-outline"
                size={28}
                color="#087A57"
              />

            </View>


            <Text
              style={styles.actionTitle}
            >
              Scan QR
            </Text>


            <Text
              style={styles.actionSubtitle}
            >
              Mark meal
            </Text>

          </TouchableOpacity>


          {/* MEALS */}

          <TouchableOpacity

            style={
              styles.actionCard
            }

            onPress={() =>
              router.push(
                "/student/meals"
              )
            }

            activeOpacity={0.8}

          >

            <View
              style={styles.actionIcon}
            >

              <Ionicons
                name="restaurant-outline"
                size={28}
                color="#087A57"
              />

            </View>


            <Text
              style={styles.actionTitle}
            >
              Meals
            </Text>


            <Text
              style={styles.actionSubtitle}
            >
              View menu
            </Text>

          </TouchableOpacity>


          {/* ATTENDANCE */}

          <TouchableOpacity

            style={
              styles.actionCard
            }

            onPress={() =>
              router.push(
                "/student/attendance"
              )
            }

            activeOpacity={0.8}

          >

            <View
              style={styles.actionIcon}
            >

              <Ionicons
                name="calendar-outline"
                size={28}
                color="#087A57"
              />

            </View>


            <Text
              style={styles.actionTitle}
            >
              Attendance
            </Text>


            <Text
              style={styles.actionSubtitle}
            >
              View history
            </Text>

          </TouchableOpacity>


          {/* LEAVE */}

          <TouchableOpacity

            style={
              styles.actionCard
            }

            onPress={() =>
              router.push(
                "/student/leave"
              )
            }

            activeOpacity={0.8}

          >

            <View
              style={styles.actionIcon}
            >

              <Ionicons
                name="document-text-outline"
                size={28}
                color="#087A57"
              />

            </View>


            <Text
              style={styles.actionTitle}
            >
              Leave
            </Text>


            <Text
              style={styles.actionSubtitle}
            >
              Apply leave
            </Text>

          </TouchableOpacity>


        </View>


        {/* LOGOUT */}

        <TouchableOpacity

          style={
            styles.logoutButton
          }

          onPress={
            handleLogout
          }

          activeOpacity={0.8}

        >

          <Ionicons
            name="log-out-outline"
            size={22}
            color="#D64545"
          />


          <Text
            style={
              styles.logoutText
            }
          >
            Logout
          </Text>

        </TouchableOpacity>


      </ScrollView>

    </View>

  );

}


const styles =
  StyleSheet.create({

    screen: {
      flex: 1,
      backgroundColor: "#F7F8FD",
    },


    content: {
      paddingHorizontal: 20,
      paddingTop: 50,
      paddingBottom: 50,
    },


    loadingContainer: {
      flex: 1,
      backgroundColor: "#F7F8FD",
      alignItems: "center",
      justifyContent: "center",
    },


    /* HEADER */

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 25,
    },


    smallText: {
      fontSize: 12,
      fontWeight: "700",
      color: "#087A57",
      letterSpacing: 1.5,
    },


    heading: {
      fontSize: 30,
      fontWeight: "800",
      color: "#07162D",
      marginTop: 4,
    },


    profileButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: "#FFFFFF",
      alignItems: "center",
      justifyContent: "center",
      elevation: 3,
    },


    /* WELCOME */

    welcomeCard: {
      backgroundColor: "#FFFFFF",
      borderRadius: 22,
      padding: 22,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      borderWidth: 1,
      borderColor: "#E8E9EE",
      elevation: 3,
    },


    welcomeInfo: {
      flex: 1,
    },


    welcomeText: {
      fontSize: 15,
      color: "#68707C",
    },


    studentName: {
      fontSize: 25,
      fontWeight: "800",
      color: "#07162D",
      marginTop: 5,
    },


    rollText: {
      fontSize: 14,
      color: "#68707C",
      marginTop: 5,
    },


    studentIcon: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: "#E8F5F0",
      alignItems: "center",
      justifyContent: "center",
      marginLeft: 10,
    },


    /* SECTION */

    sectionTitle: {
      fontSize: 20,
      fontWeight: "800",
      color: "#07162D",
      marginTop: 30,
      marginBottom: 14,
    },


    /* ACTIONS */

    actionGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      rowGap: 14,
    },


    actionCard: {
      width: "48%",
      backgroundColor: "#FFFFFF",
      borderRadius: 18,
      paddingVertical: 18,
      paddingHorizontal: 10,
      borderWidth: 1,
      borderColor: "#E8E9EE",
      alignItems: "center",
      elevation: 2,
    },


    actionIcon: {
      width: 52,
      height: 52,
      borderRadius: 16,
      backgroundColor: "#E8F5F0",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },


    actionTitle: {
      fontSize: 15,
      fontWeight: "700",
      color: "#07162D",
      textAlign: "center",
    },


    actionSubtitle: {
      fontSize: 11,
      color: "#747A84",
      marginTop: 4,
      textAlign: "center",
    },


    /* LOGOUT */

    logoutButton: {
      height: 55,
      borderRadius: 14,
      backgroundColor: "#FFF1F1",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 30,
    },


    logoutText: {
      color: "#D64545",
      fontSize: 16,
      fontWeight: "700",
      marginLeft: 8,
    },

  });