import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
  Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";

import api from "../../services/api";

export default function LeaveScreen() {
  const router = useRouter();

  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [reason, setReason] = useState("");

  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const [leaves, setLeaves] = useState([]);
  const [loadingLeaves, setLoadingLeaves] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const getAuthConfig = async () => {
    const token = await AsyncStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchLeaves = async () => {
    try {
      setLoadingLeaves(true);

      const config = await getAuthConfig();

      const response = await api.get("/leave/my", config);

      console.log("Leave history:", response.data);

      if (response.data.success) {
        setLeaves(response.data.leaves || []);
      }
    } catch (error) {
      console.log(
        "Fetch leaves error:",
        error.response?.data || error.message
      );

      if (error.response?.status === 401) {
        Alert.alert(
          "Session Expired",
          "Please login again."
        );
      }
    } finally {
      setLoadingLeaves(false);
    }
  };

  const handleFromDateChange = (event, selectedDate) => {
    setShowFromPicker(false);

    if (event.type === "dismissed") {
      return;
    }

    if (selectedDate) {
      setFromDate(selectedDate);

      if (toDate && selectedDate > toDate) {
        setToDate(null);
      }
    }
  };

  const handleToDateChange = (event, selectedDate) => {
    setShowToPicker(false);

    if (event.type === "dismissed") {
      return;
    }

    if (selectedDate) {
      if (fromDate && selectedDate < fromDate) {
        Alert.alert(
          "Invalid Date",
          "To date cannot be before From date."
        );
        return;
      }

      setToDate(selectedDate);
    }
  };

  // Browser date inputs return YYYY-MM-DD. Construct dates at local
  // midnight so comparisons and API formatting do not shift time zones.
  const handleWebFromDateChange = (value) => {
    if (!value) return;

    const selectedDate = new Date(`${value}T00:00:00`);
    setFromDate(selectedDate);

    if (toDate && selectedDate > toDate) {
      setToDate(null);
    }
  };

  const handleWebToDateChange = (value) => {
    if (!value) return;

    const selectedDate = new Date(`${value}T00:00:00`);

    if (fromDate && selectedDate < fromDate) {
      window.alert("To date cannot be before From date.");
      return;
    }

    setToDate(selectedDate);
  };

  const formatDate = (date) => {
    if (!date) return "";

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const formatDateForAPI = (date) => {
    if (!date) return null;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const formatHistoryDate = (dateValue) => {
    if (!dateValue) return "—";

    const date = new Date(dateValue);

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    switch (status?.toUpperCase()) {
      case "APPROVED":
        return {
          backgroundColor: "#E8F5F0",
          color: "#087A57",
        };

      case "REJECTED":
        return {
          backgroundColor: "#FFF1F1",
          color: "#D64545",
        };

      default:
        return {
          backgroundColor: "#FFF6E5",
          color: "#C27A00",
        };
    }
  };

  const handleSubmit = async () => {
    if (!fromDate || !toDate || !reason.trim()) {
      Alert.alert(
        "Missing Details",
        "Please select From Date, To Date and enter a reason."
      );
      return;
    }

    if (fromDate > toDate) {
      Alert.alert(
        "Invalid Dates",
        "From date cannot be greater than To date."
      );
      return;
    }

    try {
      setSubmitting(true);

      const config = await getAuthConfig();

      const payload = {
        fromDate: formatDateForAPI(fromDate),
        toDate: formatDateForAPI(toDate),
        reason: reason.trim(),
      };

      console.log("Submitting leave:", payload);

      const response = await api.post(
        "/leave/apply",
        payload,
        config
      );

      console.log("Leave submit response:", response.data);

      if (response.data.success) {
        Alert.alert(
          "Leave Submitted",
          response.data.message ||
            "Your leave request has been submitted successfully."
        );

        setFromDate(null);
        setToDate(null);
        setReason("");

        fetchLeaves();
      }
    } catch (error) {
      console.log(
        "Leave submit error:",
        error.response?.data || error.message
      );

      Alert.alert(
        "Leave Request Failed",
        error.response?.data?.message ||
          "Unable to submit leave request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color="#07162D"
            />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.smallTitle}>
              STUDENT
            </Text>

            <Text style={styles.title}>
              Leave Request
            </Text>
          </View>

          <View style={styles.headerSpace} />
        </View>

        <View style={styles.infoCard}>
          <Ionicons
            name="information-circle-outline"
            size={24}
            color="#087A57"
          />

          <Text style={styles.infoText}>
            Submit your leave request for approval by the
            mess administrator.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>
            FROM DATE
          </Text>

          {Platform.OS === "web" ? (
            <input
              type="date"
              aria-label="From date"
              value={formatDateForAPI(fromDate) || ""}
              min={formatDateForAPI(new Date())}
              onChange={(event) =>
                handleWebFromDateChange(event.target.value)
              }
              style={styles.webDateInput}
            />
          ) : (
            <>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowFromPicker(true)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="calendar-outline"
                  size={22}
                  color="#737781"
                />

                <Text
                  style={[
                    styles.dateText,
                    !fromDate && styles.placeholderText,
                  ]}
                >
                  {fromDate
                    ? formatDate(fromDate)
                    : "Select From Date"}
                </Text>
              </TouchableOpacity>

              {showFromPicker && (
                <DateTimePicker
                  value={fromDate || new Date()}
                  mode="date"
                  display="default"
                  minimumDate={new Date()}
                  onChange={handleFromDateChange}
                />
              )}
            </>
          )}

          <Text style={styles.label}>
            TO DATE
          </Text>

          {Platform.OS === "web" ? (
            <input
              type="date"
              aria-label="To date"
              value={formatDateForAPI(toDate) || ""}
              min={formatDateForAPI(fromDate || new Date())}
              onChange={(event) =>
                handleWebToDateChange(event.target.value)
              }
              style={styles.webDateInput}
            />
          ) : (
            <>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowToPicker(true)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="calendar-outline"
                  size={22}
                  color="#737781"
                />

                <Text
                  style={[
                    styles.dateText,
                    !toDate && styles.placeholderText,
                  ]}
                >
                  {toDate
                    ? formatDate(toDate)
                    : "Select To Date"}
                </Text>
              </TouchableOpacity>

              {showToPicker && (
                <DateTimePicker
                  value={toDate || fromDate || new Date()}
                  mode="date"
                  display="default"
                  minimumDate={fromDate || new Date()}
                  onChange={handleToDateChange}
                />
              )}
            </>
          )}

          <Text style={styles.label}>
            REASON
          </Text>

          <TextInput
            style={styles.reasonInput}
            placeholder="Enter reason for leave..."
            placeholderTextColor="#B8BBC3"
            value={reason}
            onChangeText={setReason}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[
              styles.submitButton,
              submitting && styles.disabledButton,
            ]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.8}
          >
            {submitting ? (
              <ActivityIndicator
                color="#FFFFFF"
              />
            ) : (
              <>
                <Text style={styles.submitText}>
                  Submit Leave Request
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={22}
                  color="#FFFFFF"
                />
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>
            Previous Requests
          </Text>

          <TouchableOpacity
            onPress={fetchLeaves}
          >
            <Ionicons
              name="refresh-outline"
              size={24}
              color="#087A57"
            />
          </TouchableOpacity>
        </View>

        {loadingLeaves ? (
          <View style={styles.historyLoading}>
            <ActivityIndicator
              size="small"
              color="#087A57"
            />

            <Text style={styles.loadingText}>
              Loading leave requests...
            </Text>
          </View>
        ) : leaves.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="document-text-outline"
                size={30}
                color="#087A57"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No previous requests
            </Text>

            <Text style={styles.emptyText}>
              Your submitted leave requests will appear here.
            </Text>
          </View>
        ) : (
          leaves.map((leave) => {
            const statusStyle =
              getStatusStyle(leave.status);

            return (
              <View
                key={leave._id}
                style={styles.leaveHistoryCard}
              >
                <View style={styles.leaveHistoryTop}>
                  <View>
                    <Text style={styles.leaveDate}>
                      {formatHistoryDate(leave.fromDate)}
                    </Text>

                    <Text style={styles.leaveTo}>
                      to {formatHistoryDate(leave.toDate)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          statusStyle.backgroundColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: statusStyle.color,
                        },
                      ]}
                    >
                      {leave.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.leaveReason}>
                  {leave.reason}
                </Text>

                {leave.remarks ? (
                  <Text style={styles.remarks}>
                    Admin: {leave.remarks}
                  </Text>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F8FD",
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },

  backButton: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },

  headerText: {
    alignItems: "center",
  },

  headerSpace: {
    width: 45,
  },

  smallTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#087A57",
    letterSpacing: 1.4,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#07162D",
    marginTop: 2,
  },

  infoCard: {
    backgroundColor: "#E8F5F0",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: "#34534A",
    marginLeft: 10,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: "#E8E9EE",
    elevation: 3,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#343943",
    letterSpacing: 0.7,
    marginBottom: 9,
    marginTop: 4,
  },

  dateInput: {
    height: 58,
    borderWidth: 1.5,
    borderColor: "#DFE1E8",
    backgroundColor: "#F9FAFF",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    marginBottom: 22,
  },

  webDateInput: {
    width: "100%",
    height: 58,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: "#DFE1E8",
    backgroundColor: "#F9FAFF",
    borderRadius: 10,
    fontSize: 16,
    color: "#20242C",
    marginBottom: 22,
    boxSizing: "border-box",
  },

  dateText: {
    fontSize: 16,
    color: "#20242C",
    marginLeft: 12,
  },

  placeholderText: {
    color: "#B8BBC3",
  },

  reasonInput: {
    height: 125,
    borderWidth: 1.5,
    borderColor: "#DFE1E8",
    backgroundColor: "#F9FAFF",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: "#20242C",
    marginBottom: 24,
  },

  submitButton: {
    height: 60,
    borderRadius: 13,
    backgroundColor: "#031126",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.7,
  },

  submitText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginRight: 10,
  },

  historyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 30,
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#07162D",
  },

  historyLoading: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 25,
    alignItems: "center",
  },

  loadingText: {
    marginTop: 10,
    color: "#747A84",
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8E9EE",
  },

  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#E8F5F0",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#07162D",
    marginTop: 12,
  },

  emptyText: {
    fontSize: 13,
    color: "#747A84",
    textAlign: "center",
    marginTop: 5,
    lineHeight: 19,
  },

  leaveHistoryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E8E9EE",
    marginBottom: 12,
  },

  leaveHistoryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  leaveDate: {
    fontSize: 16,
    fontWeight: "700",
    color: "#07162D",
  },

  leaveTo: {
    fontSize: 13,
    color: "#747A84",
    marginTop: 3,
  },

  statusBadge: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "800",
  },

  leaveReason: {
    fontSize: 14,
    color: "#4E5661",
    marginTop: 15,
    lineHeight: 20,
  },

  remarks: {
    fontSize: 13,
    color: "#747A84",
    marginTop: 10,
    fontStyle: "italic",
  },
});