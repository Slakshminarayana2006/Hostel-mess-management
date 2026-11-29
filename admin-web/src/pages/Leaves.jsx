import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

export default function Leaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [error, setError] = useState("");

  const normalizeStatus = (status) => {
    return String(status || "")
      .trim()
      .toUpperCase();
  };

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const loadLeaves = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/leave/all",
        getAuthConfig()
      );

      setLeaves(response.data.leaves || []);
    } catch (err) {
      console.log(
        "Leave Error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to load leave requests"
      );
    } finally {
      setLoading(false);
    }
  };

  const updateLeaveStatus = async (
    leaveId,
    status
  ) => {
    const action =
      status === "APPROVED"
        ? "approve"
        : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this leave request?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(leaveId);
      setError("");

      const response = await api.put(
        `/leave/${leaveId}/status`,
        {
          status: normalizeStatus(status),
          remarks: "",
        },
        getAuthConfig()
      );

      console.log(
        "Leave updated:",
        response.data
      );

      await loadLeaves();
    } catch (err) {
      console.log(
        "Leave Status Error:",
        err.response?.data || err.message
      );

      const message =
        err.response?.data?.message ||
        "Unable to update leave status";

      setError(message);
      alert(message);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredLeaves = leaves.filter(
    (leave) => {
      const studentName =
        String(
          leave.student?.name || ""
        ).toLowerCase();

      const rollNo =
        String(
          leave.student?.rollNo || ""
        ).toLowerCase();

      const course =
        String(
          leave.student?.course || ""
        ).toLowerCase();

      const branch =
        String(
          leave.student?.branch || ""
        ).toLowerCase();

      const year = String(
        leave.student?.year || ""
      ).toLowerCase();

      const searchValue =
        search.trim().toLowerCase();

      const matchesSearch =
        studentName.includes(searchValue) ||
        rollNo.includes(searchValue) ||
        course.includes(searchValue) ||
        branch.includes(searchValue) ||
        year.includes(searchValue);

      const leaveStatus =
        normalizeStatus(leave.status);

      const matchesStatus =
        statusFilter === "ALL" ||
        leaveStatus ===
          normalizeStatus(statusFilter);

      return (
        matchesSearch &&
        matchesStatus
      );
    }
  );

  const totalCount = leaves.length;

  const pendingCount = leaves.filter(
    (leave) =>
      normalizeStatus(leave.status) ===
      "PENDING"
  ).length;

  const approvedCount = leaves.filter(
    (leave) =>
      normalizeStatus(leave.status) ===
      "APPROVED"
  ).length;

  const rejectedCount = leaves.filter(
    (leave) =>
      normalizeStatus(leave.status) ===
      "REJECTED"
  ).length;

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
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
    const normalized =
      normalizeStatus(status);

    if (normalized === "APPROVED") {
      return styles.statusApproved;
    }

    if (normalized === "REJECTED") {
      return styles.statusRejected;
    }

    return styles.statusPending;
  };

  const formatStatus = (status) => {
    const normalized =
      normalizeStatus(status);

    if (!normalized) return "-";

    return (
      normalized.charAt(0) +
      normalized
        .slice(1)
        .toLowerCase()
    );
  };

  return (
    <div style={styles.page}>
      <Sidebar />

      <main style={styles.main}>
        <header style={styles.topbar}>
          <div>
            <h1 style={styles.topbarTitle}>
              Leave Request Management
            </h1>

            <p style={styles.topbarSubtitle}>
              Review, approve or reject
              student leave requests.
            </p>
          </div>

          <button
            style={styles.refreshButton}
            onClick={loadLeaves}
            disabled={loading}
          >
            {loading
              ? "Loading..."
              : "↻ Refresh"}
          </button>
        </header>

        <div style={styles.content}>
          {error && (
            <div style={styles.errorBox}>
              <span>{error}</span>

              <button
                style={styles.closeError}
                onClick={() =>
                  setError("")
                }
              >
                ×
              </button>
            </div>
          )}

          <section style={styles.statsGrid}>
            <StatCard
              title="TOTAL REQUESTS"
              value={totalCount}
              icon="▣"
              type="total"
            />

            <StatCard
              title="PENDING"
              value={pendingCount}
              icon="◷"
              type="pending"
            />

            <StatCard
              title="APPROVED"
              value={approvedCount}
              icon="✓"
              type="approved"
            />

            <StatCard
              title="REJECTED"
              value={rejectedCount}
              icon="×"
              type="rejected"
            />
          </section>

          <section style={styles.filterCard}>
            <div style={styles.searchBox}>
              <span style={styles.searchIcon}>
                ⌕
              </span>

              <input
                style={styles.searchInput}
                placeholder="Search by name, roll number, course, branch or year..."
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
              />
            </div>

            <select
              style={styles.filterSelect}
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
            >
              <option value="ALL">
                All Status
              </option>

              <option value="PENDING">
                Pending
              </option>

              <option value="APPROVED">
                Approved
              </option>

              <option value="REJECTED">
                Rejected
              </option>
            </select>
          </section>

          <section style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <div>
                <h2 style={styles.tableTitle}>
                  Leave Requests
                </h2>

                <p style={styles.tableSubtitle}>
                  {filteredLeaves.length} leave
                  requests found
                </p>
              </div>
            </div>

            {loading ? (
              <div style={styles.loadingBox}>
                <div
                  style={styles.spinner}
                />

                <p>
                  Loading leave requests...
                </p>
              </div>
            ) : filteredLeaves.length ===
              0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>
                  ✓
                </div>

                <h3>
                  No Leave Requests Found
                </h3>

                <p>
                  No leave requests match the
                  selected filter.
                </p>
              </div>
            ) : (
              <div
                style={styles.tableWrapper}
              >
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>
                        STUDENT
                      </th>

                      <th style={styles.th}>
                        ACADEMIC DETAILS
                      </th>

                      <th style={styles.th}>
                        HOSTEL / ROOM
                      </th>

                      <th style={styles.th}>
                        LEAVE PERIOD
                      </th>

                      <th style={styles.th}>
                        REASON
                      </th>

                      <th style={styles.th}>
                        STATUS
                      </th>

                      <th style={styles.th}>
                        ACTIONS
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredLeaves.map(
                      (leave) => {
                        const student =
                          leave.student || {};

                        const leaveStatus =
                          normalizeStatus(
                            leave.status
                          );

                        const isPending =
                          leaveStatus ===
                          "PENDING";

                        const isProcessing =
                          actionLoading ===
                          leave._id;

                        return (
                          <tr
                            key={leave._id}
                            style={styles.tr}
                          >
                            <td
                              style={styles.td}
                            >
                              <div
                                style={
                                  styles.studentCell
                                }
                              >
                                <div
                                  style={
                                    styles.avatar
                                  }
                                >
                                  {student.name
                                    ?.charAt(0)
                                    ?.toUpperCase() ||
                                    "S"}
                                </div>

                                <div>
                                  <strong
                                    style={
                                      styles.studentName
                                    }
                                  >
                                    {student.name ||
                                      "Unknown Student"}
                                  </strong>

                                  <p
                                    style={
                                      styles.rollNo
                                    }
                                  >
                                    {student.rollNo ||
                                      "-"}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td
                              style={styles.td}
                            >
                              <div
                                style={
                                  styles.academicCell
                                }
                              >
                                <strong>
                                  {student.course ||
                                    "-"}
                                </strong>

                                <p
                                  style={
                                    styles.detailText
                                  }
                                >
                                  {student.branch ||
                                    "-"}{" "}
                                  • Year{" "}
                                  {student.year ||
                                    "-"}
                                </p>
                              </div>
                            </td>

                            <td
                              style={styles.td}
                            >
                              <div
                                style={
                                  styles.hostelCell
                                }
                              >
                                <strong>
                                  {student.hostel ||
                                    "Main Hostel"}
                                </strong>

                                <p
                                  style={
                                    styles.detailText
                                  }
                                >
                                  Room{" "}
                                  {student.roomNo ||
                                    "-"}
                                </p>
                              </div>
                            </td>

                            <td
                              style={styles.td}
                            >
                              <div
                                style={
                                  styles.leavePeriod
                                }
                              >
                                <p>
                                  From:{" "}
                                  <strong>
                                    {formatDate(
                                      leave.fromDate
                                    )}
                                  </strong>
                                </p>

                                <p>
                                  To:{" "}
                                  <strong>
                                    {formatDate(
                                      leave.toDate
                                    )}
                                  </strong>
                                </p>
                              </div>
                            </td>

                            <td
                              style={{
                                ...styles.td,
                                maxWidth:
                                  "220px",
                              }}
                            >
                              {leave.reason ||
                                "-"}
                            </td>

                            <td
                              style={styles.td}
                            >
                              <span
                                style={getStatusStyle(
                                  leave.status
                                )}
                              >
                                {formatStatus(
                                  leave.status
                                )}
                              </span>
                            </td>

                            <td
                              style={styles.td}
                            >
                              {isPending ? (
                                <div
                                  style={
                                    styles.actionButtons
                                  }
                                >
                                  <button
                                    style={{
                                      ...styles.approveButton,
                                      opacity:
                                        isProcessing
                                          ? 0.6
                                          : 1,
                                    }}
                                    onClick={() =>
                                      updateLeaveStatus(
                                        leave._id,
                                        "APPROVED"
                                      )
                                    }
                                    disabled={
                                      isProcessing
                                    }
                                  >
                                    {isProcessing
                                      ? "Processing..."
                                      : "Approve"}
                                  </button>

                                  <button
                                    style={{
                                      ...styles.rejectButton,
                                      opacity:
                                        isProcessing
                                          ? 0.6
                                          : 1,
                                    }}
                                    onClick={() =>
                                      updateLeaveStatus(
                                        leave._id,
                                        "REJECTED"
                                      )
                                    }
                                    disabled={
                                      isProcessing
                                    }
                                  >
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span
                                  style={
                                    styles.processedText
                                  }
                                >
                                  Processed
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  type,
}) {
  const iconStyle =
    type === "approved"
      ? styles.approvedIcon
      : type === "rejected"
      ? styles.rejectedIcon
      : type === "pending"
      ? styles.pendingIcon
      : styles.totalIcon;

  return (
    <div style={styles.statCard}>
      <div style={styles.statTop}>
        <div
          style={{
            ...styles.statIcon,
            ...iconStyle,
          }}
        >
          {icon}
        </div>

        <p style={styles.statLabel}>
          {title}
        </p>
      </div>

      <h2 style={styles.statValue}>
        {value}
      </h2>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    backgroundColor: "#F7F8FD",
    color: "#07162D",
  },

  main: {
    marginLeft: "245px",
    width: "calc(100% - 245px)",
    minHeight: "100vh",
    boxSizing: "border-box",
  },

  topbar: {
    minHeight: "88px",
    backgroundColor: "#FFFFFF",
    borderBottom: "1px solid #E8E9EE",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 28px",
    boxSizing: "border-box",
  },

  topbarTitle: {
    margin: 0,
    fontSize: "28px",
    fontWeight: "700",
  },

  topbarSubtitle: {
    margin: "6px 0 0",
    color: "#68707C",
    fontSize: "14px",
  },

  refreshButton: {
    border: "none",
    backgroundColor: "#07162D",
    color: "#FFFFFF",
    padding: "11px 17px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
  },

  content: {
    padding: "28px",
    boxSizing: "border-box",
  },

  errorBox: {
    backgroundColor: "#FDE8E8",
    color: "#D64545",
    padding: "14px 16px",
    borderRadius: "10px",
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  closeError: {
    border: "none",
    backgroundColor: "transparent",
    color: "#D64545",
    fontSize: "20px",
    cursor: "pointer",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(4, minmax(0, 1fr))",
    gap: "18px",
    marginBottom: "22px",
  },

  statCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E2E6EE",
    borderRadius: "16px",
    padding: "20px",
    minHeight: "105px",
  },

  statTop: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  statIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "11px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    fontWeight: "700",
  },

  totalIcon: {
    backgroundColor: "#EEF1F6",
    color: "#52627A",
  },

  pendingIcon: {
    backgroundColor: "#FFF4D9",
    color: "#B7791F",
  },

  approvedIcon: {
    backgroundColor: "#E1F5EC",
    color: "#087A57",
  },

  rejectedIcon: {
    backgroundColor: "#FDE8E8",
    color: "#D64545",
  },

  statLabel: {
    margin: 0,
    fontSize: "11px",
    fontWeight: "800",
    color: "#68707C",
    letterSpacing: "0.6px",
  },

  statValue: {
    margin: "18px 0 0",
    fontSize: "32px",
  },

  filterCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E2E6EE",
    borderRadius: "16px",
    padding: "16px",
    display: "flex",
    gap: "14px",
    alignItems: "center",
    marginBottom: "22px",
  },

  searchBox: {
    flex: 1,
    height: "48px",
    backgroundColor: "#F3F5F9",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    padding: "0 16px",
    gap: "10px",
  },

  searchIcon: {
    color: "#68707C",
  },

  searchInput: {
    width: "100%",
    border: "none",
    outline: "none",
    backgroundColor: "transparent",
    fontSize: "13px",
    color: "#343943",
  },

  filterSelect: {
    height: "48px",
    minWidth: "150px",
    border: "1px solid #DDE1E8",
    borderRadius: "10px",
    padding: "0 14px",
    backgroundColor: "#FFFFFF",
    color: "#343943",
    outline: "none",
    cursor: "pointer",
  },

  tableCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E2E6EE",
    borderRadius: "16px",
    overflow: "hidden",
  },

  tableHeader: {
    padding: "22px",
    borderBottom: "1px solid #EEF0F4",
  },

  tableTitle: {
    margin: 0,
    fontSize: "18px",
  },

  tableSubtitle: {
    margin: "6px 0 0",
    color: "#737781",
    fontSize: "12px",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    minWidth: "1250px",
    borderCollapse: "collapse",
  },

  th: {
    padding: "15px 20px",
    textAlign: "left",
    backgroundColor: "#F3F5F9",
    color: "#68707C",
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: "0.6px",
    whiteSpace: "nowrap",
  },

  tr: {
    borderBottom: "1px solid #EEF0F4",
  },

  td: {
    padding: "16px 20px",
    fontSize: "12px",
    color: "#52627A",
    verticalAlign: "middle",
  },

  studentCell: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minWidth: "220px",
  },

  avatar: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    backgroundColor: "#E8F5F0",
    color: "#087A57",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    flexShrink: 0,
  },

  studentName: {
    color: "#07162D",
    display: "block",
  },

  rollNo: {
    margin: "5px 0 0",
    color: "#737781",
    fontSize: "11px",
  },

  academicCell: {
    minWidth: "180px",
  },

  hostelCell: {
    minWidth: "150px",
  },

  detailText: {
    margin: "5px 0 0",
    color: "#68707C",
    fontSize: "11px",
  },

  leavePeriod: {
    minWidth: "190px",
  },

  processedText: {
    color: "#9AA2AF",
    fontSize: "11px",
    fontWeight: "600",
  },

  actionButtons: {
    display: "flex",
    gap: "8px",
  },

  approveButton: {
    border: "none",
    borderRadius: "7px",
    padding: "8px 12px",
    backgroundColor: "#087A57",
    color: "#FFFFFF",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
  },

  rejectButton: {
    border: "none",
    borderRadius: "7px",
    padding: "8px 12px",
    backgroundColor: "#D64545",
    color: "#FFFFFF",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
  },

  statusPending: {
    display: "inline-block",
    padding: "7px 12px",
    borderRadius: "20px",
    backgroundColor: "#FFF4D9",
    color: "#B7791F",
    fontSize: "11px",
    fontWeight: "800",
  },

  statusApproved: {
    display: "inline-block",
    padding: "7px 12px",
    borderRadius: "20px",
    backgroundColor: "#E1F5EC",
    color: "#087A57",
    fontSize: "11px",
    fontWeight: "800",
  },

  statusRejected: {
    display: "inline-block",
    padding: "7px 12px",
    borderRadius: "20px",
    backgroundColor: "#FDE8E8",
    color: "#D64545",
    fontSize: "11px",
    fontWeight: "800",
  },

  loadingBox: {
    minHeight: "350px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#68707C",
  },

  spinner: {
    width: "34px",
    height: "34px",
    border: "3px solid #E8F5F0",
    borderTop: "3px solid #087A57",
    borderRadius: "50%",
    marginBottom: "14px",
  },

  emptyState: {
    minHeight: "300px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#68707C",
  },

  emptyIcon: {
    fontSize: "40px",
    marginBottom: "12px",
    color: "#087A57",
  },
};