import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState({});
  const [leaves, setLeaves] = useState([]);
  const [qrData, setQrData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const config = getAuthConfig();

      const [
        dashboardResponse,
        leavesResponse,
        qrResponse,
      ] = await Promise.allSettled([
        api.get("/admin/dashboard", config),
        api.get("/leave/all", config),
        api.get("/qr/current", config),
      ]);

      if (dashboardResponse.status === "fulfilled") {
        setDashboard(
          dashboardResponse.value.data.dashboard || {}
        );
      } else {
        console.log(
          "Dashboard API Error:",
          dashboardResponse.reason?.response?.data ||
            dashboardResponse.reason?.message
        );

        setError(
          dashboardResponse.reason?.response?.data?.message ||
            "Unable to load dashboard"
        );
      }

      if (leavesResponse.status === "fulfilled") {
        setLeaves(
          leavesResponse.value.data.leaves || []
        );
      } else {
        console.log(
          "Leaves API Error:",
          leavesResponse.reason?.response?.data ||
            leavesResponse.reason?.message
        );
      }

      if (qrResponse.status === "fulfilled") {
        setQrData(
          qrResponse.value.data.qr ||
            qrResponse.value.data.data ||
            null
        );
      } else {
        console.log(
          "QR API Error:",
          qrResponse.reason?.response?.data ||
            qrResponse.reason?.message
        );

        setQrData(null);
      }
    } catch (err) {
      console.log(
        "Dashboard Error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const getStatusStyle = (status) => {
    const value = status?.toUpperCase();

    if (value === "APPROVED") {
      return {
        backgroundColor: "#DDF5EA",
        color: "#087A57",
      };
    }

    if (value === "REJECTED") {
      return {
        backgroundColor: "#FDE8E8",
        color: "#D64545",
      };
    }

    return {
      backgroundColor: "#FFF0D9",
      color: "#B36B00",
    };
  };

  const adminData = JSON.parse(
    localStorage.getItem("admin") || "{}"
  );

  const adminName =
    adminData.name || "Administrator";

  const totalStudents =
    dashboard.students?.total || 0;

  const activeStudents =
    dashboard.students?.active || 0;

  const breakfast =
    dashboard.attendance?.breakfast || 0;

  const lunch =
    dashboard.attendance?.lunch || 0;

  const dinner =
    dashboard.attendance?.dinner || 0;

  const pendingLeaves =
    dashboard.pendingLeaves || 0;

  const totalMealAttendance =
    breakfast + lunch + dinner;

  const recentLeaves = leaves.slice(0, 5);

  const qrImage =
    qrData?.qrImage ||
    qrData?.qrCode ||
    qrData?.qr ||
    qrData?.image ||
    null;

  const hasActiveQR = Boolean(
    qrData && qrImage
  );

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.spinner} />

        <p style={styles.loadingText}>
          Loading dashboard...
        </p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <Sidebar
        pendingLeaves={pendingLeaves}
      />

      <main style={styles.main}>
        <header style={styles.topbar}>
          <div style={styles.breadcrumb}>
            <span>
              Hostel Operations
            </span>

            <span style={styles.arrow}>
              ›
            </span>

            <span style={styles.console}>
              Console
            </span>
          </div>

          <div style={styles.topbarRight}>
            <div style={styles.liveService}>
              <span style={styles.liveDot} />

              Mess Service Active
            </div>

            <div style={styles.adminProfile}>
              <div style={styles.avatar}>
                {adminName
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <p style={styles.adminName}>
                  {adminName}
                </p>

                <p style={styles.adminRole}>
                  Administrator
                </p>
              </div>
            </div>
          </div>
        </header>

        <div style={styles.content}>
          <div style={styles.pageHeader}>
            <div>
              <p style={styles.pageSmallTitle}>
                Hostel Mess › Overview
              </p>

              <h1 style={styles.pageTitle}>
                Dashboard
              </h1>
            </div>

            <button style={styles.dateButton}>
              📅 {formatDate(dashboard.date)}
            </button>
          </div>

          {error && (
            <div style={styles.errorBox}>
              {error}
            </div>
          )}

          <section style={styles.welcomeCard}>
            <div style={styles.welcomeLeft}>
              <div style={styles.managementTag}>
                HOSTEL MESS MANAGEMENT
              </div>

              <h2 style={styles.welcomeHeading}>
                Welcome back, {adminName}
              </h2>

              <p style={styles.welcomeDescription}>
                Manage students, meal attendance,
                leave requests and QR meal access
                from one dashboard.
              </p>
            </div>

            <div style={styles.headcountBox}>
              <p style={styles.headcountLabel}>
                ● ACTIVE STUDENTS
              </p>

              <div style={styles.headcountNumber}>
                {activeStudents}

                <span>
                  / {totalStudents}
                </span>
              </div>

              <div style={styles.progressTrack}>
                <div
                  style={{
                    ...styles.progressFill,
                    width:
                      totalStudents > 0
                        ? `${Math.min(
                            (
                              activeStudents /
                              totalStudents
                            ) * 100,
                            100
                          )}%`
                        : "0%",
                  }}
                />
              </div>

              <p style={styles.remainingText}>
                Total active student accounts
              </p>
            </div>
          </section>

          <section style={styles.statsGrid}>
            <StatCard
              title="Total Students"
              value={totalStudents}
              icon="♙"
              iconBackground="#CDEFE3"
              iconColor="#087A57"
            />

            <StatCard
              title="Active Students"
              value={activeStudents}
              icon="✓"
              iconBackground="#CDEFE3"
              iconColor="#087A57"
            />

            <StatCard
              title="Today's Meal Attendance"
              value={totalMealAttendance}
              icon="▤"
              iconBackground="#E7ECF4"
              iconColor="#52627A"
            />

            <StatCard
              title="Pending Leave Requests"
              value={pendingLeaves}
              icon="◷"
              iconBackground="#FFE6C4"
              iconColor="#A65B00"
            />
          </section>

          <section style={styles.mealSection}>
            <div style={styles.sectionHeader}>
              <div>
                <p style={styles.sectionSmallTitle}>
                  TODAY'S OPERATIONS
                </p>

                <h2 style={styles.sectionTitle}>
                  Meal Attendance
                </h2>
              </div>

              <span style={styles.totalAttendanceBadge}>
                Total: {totalMealAttendance}
              </span>
            </div>

            <div style={styles.mealGrid}>
              <MealCard
                title="Breakfast"
                value={breakfast}
                icon="☀"
              />

              <MealCard
                title="Lunch"
                value={lunch}
                icon="☕"
              />

              <MealCard
                title="Dinner"
                value={dinner}
                icon="☾"
              />
            </div>
          </section>

          <section style={styles.quickActions}>
            <p style={styles.quickTitle}>
              QUICK ACTIONS:
            </p>

            <button
              style={styles.darkButton}
              onClick={() =>
                navigate("/admin/students")
              }
            >
              ＋ Manage Students
            </button>

            <button
              style={styles.greenButton}
              onClick={() =>
                navigate("/admin/qr")
              }
            >
              ▣ QR Management
            </button>

            <button
              style={styles.lightButton}
              onClick={() =>
                navigate("/admin/attendance")
              }
            >
              ▤ Attendance
            </button>

            <button
              style={styles.pendingButton}
              onClick={() =>
                navigate("/admin/leaves")
              }
            >
              ⚑ Pending Leaves ({pendingLeaves})
            </button>
          </section>

          <div style={styles.lowerGrid}>
            <section style={styles.tableCard}>
              <div style={styles.cardHeader}>
                <div>
                  <h2 style={styles.cardTitle}>
                    <span style={styles.greenDot}>
                      ●
                    </span>

                    Recent Leave Requests
                  </h2>

                  <p style={styles.cardSubtitle}>
                    Latest student leave applications
                  </p>
                </div>

                <button
                  style={styles.viewAllButton}
                  onClick={() =>
                    navigate("/admin/leaves")
                  }
                >
                  View All →
                </button>
              </div>

              <div style={styles.table}>
                <div style={styles.tableHeader}>
                  <span>STUDENT</span>
                  <span>ROLL NUMBER</span>
                  <span>LEAVE WINDOW</span>
                  <span>REASON</span>
                  <span>STATUS</span>
                </div>

                {recentLeaves.length === 0 ? (
                  <div style={styles.emptyState}>
                    No leave requests found
                  </div>
                ) : (
                  recentLeaves.map((leave) => (
                    <div
                      style={styles.tableRow}
                      key={leave._id}
                    >
                      <div style={styles.studentCell}>
                        <div style={styles.smallAvatar}>
                          {leave.student?.name
                            ?.charAt(0)
                            ?.toUpperCase() || "S"}
                        </div>

                        <p
                          style={
                            styles.studentTableName
                          }
                        >
                          {leave.student?.name ||
                            "Student"}
                        </p>
                      </div>

                      <span style={styles.rollNumber}>
                        {leave.student?.rollNo || "-"}
                      </span>

                      <span style={styles.leaveDate}>
                        {formatDate(
                          leave.fromDate
                        )}

                        <br />

                        {formatDate(
                          leave.toDate
                        )}
                      </span>

                      <span style={styles.reason}>
                        {leave.reason || "-"}
                      </span>

                      <span
                        style={{
                          ...styles.statusBadge,
                          ...getStatusStyle(
                            leave.status
                          ),
                        }}
                      >
                        {leave.status || "PENDING"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section style={styles.qrCard}>
              <div style={styles.qrHeader}>
                <div>
                  <h2 style={styles.qrTitle}>
                    CURRENT MEAL QR
                  </h2>

                  <p style={styles.qrSubtitle}>
                    QR Meal Access
                  </p>
                </div>

                <span
                  style={
                    hasActiveQR
                      ? styles.liveBadge
                      : styles.inactiveBadge
                  }
                >
                  ●{" "}
                  {hasActiveQR
                    ? "Active"
                    : "Inactive"}
                </span>
              </div>

              <div style={styles.qrDisplay}>
                {hasActiveQR ? (
                  <img
                    src={qrImage}
                    alt="Current Meal QR"
                    style={styles.qrImage}
                  />
                ) : (
                  <div style={styles.qrPlaceholder}>
                    <span
                      style={
                        styles.qrPlaceholderIcon
                      }
                    >
                      ▣
                    </span>

                    <p
                      style={
                        styles.qrPlaceholderText
                      }
                    >
                      No active QR available
                    </p>
                  </div>
                )}
              </div>

              <button
                style={styles.fullscreenButton}
                onClick={() =>
                  navigate("/admin/qr")
                }
              >
                Open QR Management
              </button>

              <div style={styles.qrAttendanceInfo}>
                <p>
                  Today's meal attendance
                </p>

                <h3>
                  {totalMealAttendance}
                </h3>

                <span>
                  Breakfast {breakfast} · Lunch{" "}
                  {lunch} · Dinner {dinner}
                </span>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  iconBackground,
  iconColor,
}) {
  return (
    <div style={styles.statCard}>
      <div style={styles.statTop}>
        <p style={styles.statTitle}>
          {title}
        </p>

        <div
          style={{
            ...styles.statIcon,
            backgroundColor: iconBackground,
            color: iconColor,
          }}
        >
          {icon}
        </div>
      </div>

      <h2 style={styles.statValue}>
        {value}
      </h2>
    </div>
  );
}

function MealCard({
  title,
  value,
  icon,
}) {
  return (
    <div style={styles.mealCard}>
      <div style={styles.mealIcon}>
        {icon}
      </div>

      <div>
        <p style={styles.mealTitle}>
          {title}
        </p>

        <h2 style={styles.mealValue}>
          {value}
        </h2>

        <p style={styles.mealSubtitle}>
          Attendance records
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    backgroundColor: "#F7F8FD",
    fontFamily:
      "Inter, Arial, Helvetica, sans-serif",
    color: "#07162D",
  },

  loadingPage: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F7F8FD",
  },

  spinner: {
    width: "42px",
    height: "42px",
    border: "4px solid #E8F5F0",
    borderTop: "4px solid #087A57",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },

  loadingText: {
    marginTop: "15px",
    color: "#68707C",
  },

  main: {
    marginLeft: "245px",
    width: "calc(100% - 245px)",
  },

  topbar: {
    height: "72px",
    backgroundColor: "#FFFFFF",
    borderBottom: "1px solid #E8E9EE",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 28px",
  },

  breadcrumb: {
    display: "flex",
    gap: "8px",
    color: "#737781",
    fontSize: "13px",
  },

  arrow: {
    color: "#AAB0BA",
  },

  console: {
    color: "#07162D",
  },

  topbarRight: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
  },

  liveService: {
    backgroundColor: "#CDEFE3",
    color: "#087A57",
    padding: "9px 14px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "600",
  },

  liveDot: {
    display: "inline-block",
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    backgroundColor: "#087A57",
    marginRight: "6px",
  },

  adminProfile: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "#E8F5F0",
    color: "#087A57",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  adminName: {
    margin: 0,
    fontSize: "13px",
    fontWeight: "700",
  },

  adminRole: {
    margin: "3px 0 0",
    fontSize: "10px",
    color: "#68707C",
  },

  content: {
    padding: "25px 28px 40px",
  },

  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
  },

  pageSmallTitle: {
    margin: 0,
    color: "#68707C",
    fontSize: "11px",
  },

  pageTitle: {
    margin: "7px 0 0",
    fontSize: "30px",
  },

  dateButton: {
    border: "none",
    backgroundColor: "#EEF1F6",
    color: "#343943",
    padding: "11px 15px",
    borderRadius: "9px",
  },

  errorBox: {
    backgroundColor: "#FDE8E8",
    color: "#D64545",
    padding: "14px",
    borderRadius: "10px",
    marginBottom: "15px",
  },

  welcomeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "18px",
    padding: "25px",
    borderLeft: "5px solid #087A57",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow:
      "0 3px 12px rgba(0,0,0,0.04)",
  },

  welcomeLeft: {
    maxWidth: "65%",
  },

  managementTag: {
    display: "inline-block",
    backgroundColor: "#CDEFE3",
    color: "#087A57",
    padding: "6px 10px",
    borderRadius: "10px",
    fontSize: "10px",
    fontWeight: "700",
  },

  welcomeHeading: {
    margin: "13px 0 8px",
    fontSize: "23px",
  },

  welcomeDescription: {
    margin: 0,
    color: "#68707C",
    fontSize: "13px",
    lineHeight: "1.6",
  },

  headcountBox: {
    width: "220px",
    backgroundColor: "#F0F4FA",
    padding: "20px",
    borderRadius: "14px",
  },

  headcountLabel: {
    margin: 0,
    color: "#087A57",
    fontSize: "10px",
    fontWeight: "700",
  },

  headcountNumber: {
    marginTop: "14px",
    fontSize: "25px",
    fontWeight: "800",
  },

  progressTrack: {
    width: "100%",
    height: "6px",
    backgroundColor: "#DDE3EC",
    borderRadius: "10px",
    marginTop: "14px",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#087A57",
    borderRadius: "10px",
  },

  remainingText: {
    fontSize: "11px",
    color: "#68707C",
    margin: "10px 0 0",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(4, minmax(0, 1fr))",
    gap: "16px",
    marginTop: "20px",
  },

  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "20px",
    border: "1px solid #E8E9EE",
  },

  statTop: {
    display: "flex",
    justifyContent: "space-between",
  },

  statTitle: {
    margin: 0,
    fontSize: "12px",
    color: "#68707C",
  },

  statIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },

  statValue: {
    margin: "20px 0 0",
    fontSize: "28px",
  },

  mealSection: {
    marginTop: "20px",
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "20px",
    border: "1px solid #E8E9EE",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionSmallTitle: {
    margin: 0,
    color: "#087A57",
    fontSize: "10px",
    fontWeight: "700",
  },

  sectionTitle: {
    margin: "6px 0 0",
    fontSize: "18px",
  },

  totalAttendanceBadge: {
    backgroundColor: "#E8F5F0",
    color: "#087A57",
    padding: "8px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "700",
  },

  mealGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(3, 1fr)",
    gap: "15px",
    marginTop: "20px",
  },

  mealCard: {
    backgroundColor: "#F7F8FD",
    borderRadius: "14px",
    padding: "18px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  mealIcon: {
    width: "48px",
    height: "48px",
    backgroundColor: "#E8F5F0",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },

  mealTitle: {
    margin: 0,
    fontSize: "12px",
    color: "#68707C",
  },

  mealValue: {
    margin: "5px 0",
    fontSize: "25px",
  },

  mealSubtitle: {
    margin: 0,
    fontSize: "10px",
    color: "#AAB0BA",
  },

  quickActions: {
    marginTop: "20px",
    padding: "14px 18px",
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    border: "1px solid #E8E9EE",
  },

  quickTitle: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#68707C",
  },

  darkButton: {
    border: "none",
    backgroundColor: "#07162D",
    color: "#FFFFFF",
    padding: "11px 15px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
  },

  greenButton: {
    border: "none",
    backgroundColor: "#087A57",
    color: "#FFFFFF",
    padding: "11px 15px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
  },

  lightButton: {
    border: "none",
    backgroundColor: "#EEF1F6",
    color: "#343943",
    padding: "11px 15px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
  },

  pendingButton: {
    border: "none",
    backgroundColor: "#FFF0D9",
    color: "#8A5700",
    padding: "11px 15px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
    marginLeft: "auto",
  },

  lowerGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    gap: "20px",
    marginTop: "20px",
  },

  tableCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    border: "1px solid #E8E9EE",
    overflow: "hidden",
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px",
  },

  cardTitle: {
    margin: 0,
    fontSize: "16px",
  },

  greenDot: {
    color: "#087A57",
    marginRight: "8px",
  },

  cardSubtitle: {
    margin: "6px 0 0",
    color: "#737781",
    fontSize: "11px",
  },

  viewAllButton: {
    border: "none",
    backgroundColor: "transparent",
    color: "#087A57",
    fontWeight: "700",
    cursor: "pointer",
  },

  tableHeader: {
    display: "grid",
    gridTemplateColumns:
      "1.5fr 1fr 1.2fr 1.7fr 1fr",
    backgroundColor: "#F1F4F9",
    padding: "15px 20px",
    fontSize: "10px",
    fontWeight: "700",
    color: "#68707C",
  },

  tableRow: {
    display: "grid",
    gridTemplateColumns:
      "1.5fr 1fr 1.2fr 1.7fr 1fr",
    padding: "15px 20px",
    alignItems: "center",
    borderBottom: "1px solid #EEF0F4",
    fontSize: "12px",
  },

  studentCell: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
  },

  smallAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#E8F5F0",
    color: "#087A57",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
  },

  studentTableName: {
    margin: 0,
    fontWeight: "600",
  },

  rollNumber: {
    fontWeight: "600",
    color: "#52627A",
  },

  leaveDate: {
    lineHeight: "1.5",
    color: "#52627A",
  },

  reason: {
    color: "#52627A",
    paddingRight: "10px",
    wordBreak: "break-word",
  },

  statusBadge: {
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: "700",
    width: "fit-content",
  },

  emptyState: {
    padding: "50px",
    textAlign: "center",
    color: "#737781",
  },

  qrCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    border: "1px solid #E8E9EE",
    padding: "20px",
  },

  qrHeader: {
    display: "flex",
    justifyContent: "space-between",
  },

  qrTitle: {
    margin: 0,
    fontSize: "13px",
  },

  qrSubtitle: {
    margin: "7px 0 0",
    fontSize: "15px",
    fontWeight: "700",
  },

  liveBadge: {
    backgroundColor: "#CDEFE3",
    color: "#087A57",
    padding: "6px 9px",
    borderRadius: "10px",
    fontSize: "10px",
    fontWeight: "700",
  },

  inactiveBadge: {
    backgroundColor: "#FDE8E8",
    color: "#D64545",
    padding: "6px 9px",
    borderRadius: "10px",
    fontSize: "10px",
    fontWeight: "700",
  },

  qrDisplay: {
    marginTop: "20px",
    height: "220px",
    backgroundColor: "#F1F4F9",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  qrImage: {
    width: "180px",
    height: "180px",
    objectFit: "contain",
  },

  qrPlaceholder: {
    textAlign: "center",
  },

  qrPlaceholderIcon: {
    fontSize: "44px",
  },

  qrPlaceholderText: {
    color: "#68707C",
    fontSize: "12px",
  },

  fullscreenButton: {
    width: "100%",
    marginTop: "15px",
    border: "none",
    backgroundColor: "#EEF1F6",
    color: "#343943",
    padding: "12px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
  },

  qrAttendanceInfo: {
    marginTop: "18px",
    backgroundColor: "#E8F5F0",
    borderRadius: "12px",
    padding: "15px",
    textAlign: "center",
  },
};