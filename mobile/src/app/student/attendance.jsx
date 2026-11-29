import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  useRouter,
} from "expo-router";

import api from "../../services/api";


export default function AttendanceScreen() {

  const router =
    useRouter();


  const [
    loading,
    setLoading,
  ] =
    useState(true);


  const [
    refreshing,
    setRefreshing,
  ] =
    useState(false);


  const [
    attendanceData,
    setAttendanceData,
  ] =
    useState([]);


  const [
    error,
    setError,
  ] =
    useState("");


  useEffect(() => {

    loadAttendance();

  }, []);


  const loadAttendance =
    async (
      isRefreshing = false
    ) => {

      try {

        if (
          isRefreshing
        ) {

          setRefreshing(
            true
          );

        } else {

          setLoading(
            true
          );

        }


        setError("");


        const response =
          await api.get(
            "/attendance/history"
          );


        if (
          response.data?.success
        ) {

          setAttendanceData(
            response.data.history ||
            []
          );

        } else {

          setError(
            response.data?.message ||
            "Unable to load attendance history"
          );

        }

      } catch (err) {

        console.log(
          "Attendance loading error:",
          err.response?.data ||
          err.message
        );


        setError(

          err.response?.data?.message ||

          err.message ||

          "Unable to load attendance history"

        );

      } finally {

        setLoading(
          false
        );


        setRefreshing(
          false
        );

      }

    };


  const handleRefresh =
    () => {

      loadAttendance(
        true
      );

    };


  const totalPresent =
    attendanceData.length;


  if (
    loading
  ) {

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


        <Text
          style={
            styles.loadingText
          }
        >
          Loading attendance...
        </Text>

      </View>

    );

  }


  return (

    <View
      style={
        styles.screen
      }
    >

      <ScrollView

        showsVerticalScrollIndicator={
          false
        }

        contentContainerStyle={
          styles.content
        }

        refreshControl={

          <RefreshControl

            refreshing={
              refreshing
            }

            onRefresh={
              handleRefresh
            }

            colors={
              ["#087A57"]
            }

          />

        }

      >


        {/* HEADER */}

        <View
          style={
            styles.header
          }
        >

          <TouchableOpacity

            style={
              styles.backButton
            }

            onPress={() =>
              router.replace(
                "/student/dashboard"
              )
            }

          >

            <Ionicons
              name="arrow-back"
              size={24}
              color="#07162D"
            />

          </TouchableOpacity>


          <View>

            <Text
              style={
                styles.smallTitle
              }
            >
              STUDENT
            </Text>


            <Text
              style={
                styles.title
              }
            >
              Attendance
            </Text>

          </View>


          <View
            style={
              styles.headerSpace
            }
          />

        </View>


        {/* SUMMARY */}

        <View
          style={
            styles.summaryCard
          }
        >

          <View
            style={
              styles.summaryItem
            }
          >

            <View
              style={
                styles.summaryIcon
              }
            >

              <Ionicons
                name="checkmark-circle-outline"
                size={28}
                color="#087A57"
              />

            </View>


            <Text
              style={
                styles.summaryNumber
              }
            >
              {totalPresent}
            </Text>


            <Text
              style={
                styles.summaryLabel
              }
            >
              Meals Marked
            </Text>

          </View>


          <View
            style={
              styles.divider
            }
          />


          <View
            style={
              styles.summaryItem
            }
          >

            <View
              style={
                styles.summaryIcon
              }
            >

              <Ionicons
                name="restaurant-outline"
                size={28}
                color="#087A57"
              />

            </View>


            <Text
              style={
                styles.summaryNumber
              }
            >
              {
                countUniqueDays(
                  attendanceData
                )
              }
            </Text>


            <Text
              style={
                styles.summaryLabel
              }
            >
              Days Attended
            </Text>

          </View>


          <View
            style={
              styles.divider
            }
          />


          <View
            style={
              styles.summaryItem
            }
          >

            <View
              style={
                styles.summaryIcon
              }
            >

              <Ionicons
                name="calendar-outline"
                size={28}
                color="#087A57"
              />

            </View>


            <Text
              style={
                styles.summaryNumber
              }
            >
              {
                countTodayAttendance(
                  attendanceData
                )
              }
            </Text>


            <Text
              style={
                styles.summaryLabel
              }
            >
              Today
            </Text>

          </View>

        </View>


        {/* HISTORY */}

        <Text
          style={
            styles.sectionTitle
          }
        >
          Attendance History
        </Text>


        {
          error ? (

            <View
              style={
                styles.errorBox
              }
            >

              <Ionicons
                name="alert-circle-outline"
                size={24}
                color="#D64545"
              />


              <Text
                style={
                  styles.errorText
                }
              >
                {error}
              </Text>

            </View>

          ) : attendanceData.length ===
          0 ? (

            <View
              style={
                styles.emptyCard
              }
            >

              <View
                style={
                  styles.emptyIcon
                }
              >

                <Ionicons
                  name="calendar-outline"
                  size={40}
                  color="#087A57"
                />

              </View>


              <Text
                style={
                  styles.emptyTitle
                }
              >
                No Attendance Yet
              </Text>


              <Text
                style={
                  styles.emptyText
                }
              >
                Your meal attendance history
                will appear here after you
                scan a QR code.
              </Text>

            </View>

          ) : (

            attendanceData.map(
              (
                item,
                index
              ) => (

                <View

                  key={
                    item._id ||
                    item.id ||
                    index
                  }

                  style={
                    styles.attendanceCard
                  }

                >


                  <View
                    style={
                      styles.dateBox
                    }
                  >

                    <Ionicons
                      name="calendar-outline"
                      size={23}
                      color="#087A57"
                    />

                  </View>


                  <View
                    style={
                      styles.attendanceInfo
                    }
                  >

                    <Text
                      style={
                        styles.dateText
                      }
                    >
                      {
                        formatDate(
                          item.date
                        )
                      }
                    </Text>


                    <Text
                      style={
                        styles.mealText
                      }
                    >
                      {
                        formatSession(
                          item.session
                        )
                      }

                      {
                        item.mealType
                          ? ` • ${formatMealType(
                              item.mealType
                            )}`
                          : ""
                      }

                    </Text>


                    <View
                      style={
                        styles.timeRow
                      }
                    >

                      <Ionicons
                        name="time-outline"
                        size={14}
                        color="#7A808A"
                      />


                      <Text
                        style={
                          styles.timeText
                        }
                      >
                        {
                          formatTime(
                            item.scanTime
                          )
                        }
                      </Text>

                    </View>

                  </View>


                  {/* PRESENT */}

                  <View
                    style={[
                      styles.statusBadge,
                      styles.presentBadge,
                    ]}
                  >

                    <Ionicons
                      name="checkmark"
                      size={14}
                      color="#087A57"
                    />


                    <Text
                      style={[
                        styles.statusText,
                        styles.presentText,
                      ]}
                    >
                      Present
                    </Text>

                  </View>


                </View>

              )
            )

          )
        }


      </ScrollView>

    </View>

  );

}


/* FORMAT DATE */

function formatDate(
  value
) {

  if (
    !value
  ) {

    return "-";

  }


  const date =
    new Date(
      value
    );


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {

    return "-";

  }


  return date.toLocaleDateString(
    "en-IN",
    {

      day:
        "2-digit",

      month:
        "short",

      year:
        "numeric",

    }
  );

}


/* FORMAT TIME */

function formatTime(
  value
) {

  if (
    !value
  ) {

    return "-";

  }


  const date =
    new Date(
      value
    );


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {

    return "-";

  }


  return date.toLocaleTimeString(
    "en-IN",
    {

      hour:
        "2-digit",

      minute:
        "2-digit",

      hour12:
        true,

    }
  );

}


/* FORMAT SESSION */

function formatSession(
  value
) {

  if (
    !value
  ) {

    return "Meal";

  }


  return String(
    value
  )

    .replace(
      /_/g,
      " "
    )

    .replace(
      /\b\w/g,
      (
        letter
      ) =>
        letter.toUpperCase()
    );

}


/* FORMAT MEAL TYPE */

function formatMealType(
  value
) {

  if (
    value ===
    "NON_VEG"
  ) {

    return "Non-Veg";

  }


  if (
    value ===
    "VEG"
  ) {

    return "Veg";

  }


  return "";

}


/* UNIQUE DAYS */

function countUniqueDays(
  records
) {

  const days =
    new Set();


  records.forEach(
    (
      item
    ) => {

      if (
        item.date
      ) {

        const date =
          new Date(
            item.date
          );


        if (
          !Number.isNaN(
            date.getTime()
          )
        ) {

          days.add(
            date.toDateString()
          );

        }

      }

    }
  );


  return days.size;

}


/* TODAY ATTENDANCE */

function countTodayAttendance(
  records
) {

  const today =
    new Date();


  today.setHours(
    0,
    0,
    0,
    0
  );


  return records.filter(
    (
      item
    ) => {

      if (
        !item.date
      ) {

        return false;

      }


      const date =
        new Date(
          item.date
        );


      date.setHours(
        0,
        0,
        0,
        0
      );


      return (
        date.getTime() ===
        today.getTime()
      );

    }
  ).length;

}


const styles =
  StyleSheet.create({

    screen: {
      flex: 1,
      backgroundColor:
        "#F7F8FD",
    },


    content: {
      paddingHorizontal:
        20,

      paddingTop:
        50,

      paddingBottom:
        40,
    },


    loadingContainer: {
      flex: 1,
      backgroundColor:
        "#F7F8FD",

      alignItems:
        "center",

      justifyContent:
        "center",
    },


    loadingText: {
      marginTop:
        12,

      fontSize:
        14,

      color:
        "#68707C",
    },


    /* HEADER */

    header: {
      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      marginBottom:
        25,
    },


    backButton: {
      width:
        45,

      height:
        45,

      borderRadius:
        14,

      backgroundColor:
        "#FFFFFF",

      alignItems:
        "center",

      justifyContent:
        "center",

      elevation:
        2,
    },


    headerSpace: {
      width:
        45,
    },


    smallTitle: {
      textAlign:
        "center",

      fontSize:
        11,

      fontWeight:
        "700",

      color:
        "#087A57",

      letterSpacing:
        1.4,
    },


    title: {
      fontSize:
        27,

      fontWeight:
        "800",

      color:
        "#07162D",

      marginTop:
        2,
    },


    /* SUMMARY */

    summaryCard: {
      backgroundColor:
        "#FFFFFF",

      borderRadius:
        20,

      paddingVertical:
        20,

      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-around",

      borderWidth:
        1,

      borderColor:
        "#E8E9EE",

      elevation:
        3,
    },


    summaryItem: {
      flex:
        1,

      alignItems:
        "center",
    },


    summaryIcon: {
      width:
        45,

      height:
        45,

      borderRadius:
        23,

      backgroundColor:
        "#E8F5F0",

      alignItems:
        "center",

      justifyContent:
        "center",
    },


    summaryNumber: {
      fontSize:
        21,

      fontWeight:
        "800",

      color:
        "#07162D",

      marginTop:
        7,
    },


    summaryLabel: {
      fontSize:
        10,

      color:
        "#747A84",

      marginTop:
        2,

      textAlign:
        "center",
    },


    divider: {
      width:
        1,

      height:
        70,

      backgroundColor:
        "#E8E9EE",
    },


    /* HISTORY */

    sectionTitle: {
      fontSize:
        20,

      fontWeight:
        "800",

      color:
        "#07162D",

      marginTop:
        30,

      marginBottom:
        14,
    },


    attendanceCard: {
      backgroundColor:
        "#FFFFFF",

      borderRadius:
        17,

      padding:
        15,

      marginBottom:
        12,

      flexDirection:
        "row",

      alignItems:
        "center",

      borderWidth:
        1,

      borderColor:
        "#E8E9EE",

      elevation:
        1,
    },


    dateBox: {
      width:
        50,

      height:
        50,

      borderRadius:
        15,

      backgroundColor:
        "#E8F5F0",

      alignItems:
        "center",

      justifyContent:
        "center",
    },


    attendanceInfo: {
      flex:
        1,

      marginLeft:
        13,
    },


    dateText: {
      fontSize:
        15,

      fontWeight:
        "700",

      color:
        "#07162D",
    },


    mealText: {
      fontSize:
        13,

      color:
        "#343942",

      marginTop:
        3,
    },


    timeRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      marginTop:
        4,
    },


    timeText: {
      fontSize:
        11,

      color:
        "#7A808A",

      marginLeft:
        4,
    },


    /* STATUS */

    statusBadge: {
      flexDirection:
        "row",

      alignItems:
        "center",

      paddingHorizontal:
        9,

      paddingVertical:
        6,

      borderRadius:
        20,
    },


    presentBadge: {
      backgroundColor:
        "#E8F5F0",
    },


    statusText: {
      fontSize:
        11,

      fontWeight:
        "700",

      marginLeft:
        3,
    },


    presentText: {
      color:
        "#087A57",
    },


    /* ERROR */

    errorBox: {
      backgroundColor:
        "#FFF0F0",

      borderRadius:
        16,

      padding:
        18,

      flexDirection:
        "row",

      alignItems:
        "center",
    },


    errorText: {
      flex:
        1,

      marginLeft:
        10,

      color:
        "#D64545",

      fontSize:
        14,
    },


    /* EMPTY */

    emptyCard: {
      backgroundColor:
        "#FFFFFF",

      borderRadius:
        20,

      padding:
        35,

      alignItems:
        "center",

      borderWidth:
        1,

      borderColor:
        "#E8E9EE",
    },


    emptyIcon: {
      width:
        75,

      height:
        75,

      borderRadius:
        38,

      backgroundColor:
        "#E8F5F0",

      alignItems:
        "center",

      justifyContent:
        "center",
    },


    emptyTitle: {
      marginTop:
        16,

      fontSize:
        18,

      fontWeight:
        "800",

      color:
        "#07162D",
    },


    emptyText: {
      marginTop:
        8,

      fontSize:
        13,

      color:
        "#747A84",

      textAlign:
        "center",

      lineHeight:
        20,
    },

  });