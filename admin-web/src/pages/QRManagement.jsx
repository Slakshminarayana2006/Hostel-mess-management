import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

const MEAL_SESSIONS = [
  {
    value: "BREAKFAST",
    label: "Breakfast",
    icon: "☀",
  },
  {
    value: "LUNCH",
    label: "Lunch",
    icon: "☕",
  },
  {
    value: "DINNER",
    label: "Dinner",
    icon: "☾",
  },
];

export default function QRManagement() {
  const [currentQR, setCurrentQR] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [showQRModal, setShowQRModal] = useState(false);

  const [form, setForm] = useState({
    date: getTodayDate(),
    session: "BREAKFAST",
    startTime: getDefaultStartTime(),
    endTime: getDefaultEndTime(),
    requireMealSelection: false,
  });

  useEffect(() => {
    loadCurrentQR();
  }, []);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setShowQRModal(false);
      }
    }

    if (showQRModal) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "auto";
    };
  }, [showQRModal]);

  function getAuthConfig() {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }

  function normalizeQR(qr) {
    if (!qr) return null;

    return {
      id: qr.id || qr._id,
      session: qr.session,
      date: qr.date,
      startTime: qr.startTime,
      endTime: qr.endTime,
      requireMealSelection:
        qr.requireMealSelection || false,
      qrImage:
        qr.qrImage ||
        qr.qrCode ||
        qr.qr ||
        qr.image ||
        null,
    };
  }

  async function loadCurrentQR() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/qr/current",
        getAuthConfig()
      );

      const qr =
        response.data?.qr ||
        response.data?.data ||
        null;

      setCurrentQR(normalizeQR(qr));
    } catch (err) {
      console.log(
        "Current QR Error:",
        err.response?.data || err.message
      );

      if (err.response?.status === 404) {
        setCurrentQR(null);
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load current QR"
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateQR(event) {
    event.preventDefault();

    if (
      !form.date ||
      !form.session ||
      !form.startTime ||
      !form.endTime
    ) {
      alert("Please fill all required fields");
      return;
    }

    const startTime = combineDateAndTime(
      form.date,
      form.startTime
    );

    const endTime = combineDateAndTime(
      form.date,
      form.endTime
    );

    if (new Date(startTime) >= new Date(endTime)) {
      alert("End time must be later than start time");
      return;
    }

    try {
      setGenerating(true);
      setError("");

      const payload = {
        date: form.date,
        session: form.session,
        requireMealSelection:
          form.requireMealSelection,
        startTime,
        endTime,
      };

      console.log(
        "Generating QR with:",
        payload
      );

      const response = await api.post(
        "/qr/generate",
        payload,
        getAuthConfig()
      );

      console.log(
        "Generated QR Response:",
        response.data
      );

      const generatedQR =
        response.data?.qr ||
        response.data?.data;

      if (!generatedQR) {
        throw new Error(
          "QR data was not returned by the server"
        );
      }

      const normalizedQR = normalizeQR({
        ...generatedQR,
        session:
          generatedQR.session ||
          form.session,
        date:
          generatedQR.date ||
          form.date,
        startTime:
          generatedQR.startTime ||
          startTime,
        endTime:
          generatedQR.endTime ||
          endTime,
        requireMealSelection:
          typeof generatedQR.requireMealSelection ===
          "boolean"
            ? generatedQR.requireMealSelection
            : form.requireMealSelection,
      });

      setCurrentQR(normalizedQR);

      setShowQRModal(true);

      alert(
        response.data?.message ||
          "QR generated successfully"
      );
    } catch (err) {
      console.log(
        "Generate QR Error:",
        err.response?.data || err.message
      );

      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to generate QR";

      setError(message);

      alert(message);
    } finally {
      setGenerating(false);
    }
  }

  function handleChange(name, value) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  const selectedSession =
    MEAL_SESSIONS.find(
      (item) =>
        item.value === currentQR?.session
    ) || {
      value: "",
      label: "-",
      icon: "▣",
    };

  return (
    <>
      <style>
        {`
          @keyframes qrModalAppear {
            from {
              opacity: 0;
              transform: scale(0.94) translateY(10px);
            }

            to {
              opacity: 1;
              transform: scale(1) translateY(0);
            }
          }

          @media (max-width: 1100px) {
            .qr-stats-grid {
              grid-template-columns: 1fr !important;
            }

            .qr-main-grid {
              grid-template-columns: 1fr !important;
            }
          }

          @media (max-width: 850px) {
            .qr-main {
              margin-left: 0 !important;
              width: 100% !important;
            }

            .qr-topbar {
              flex-direction: column !important;
              align-items: flex-start !important;
              gap: 15px !important;
            }
          }

          @media (max-width: 600px) {
            .qr-content {
              padding: 16px !important;
            }

            .qr-time-grid {
              grid-template-columns: 1fr !important;
            }

            .qr-details {
              grid-template-columns: 1fr !important;
            }
          }
        `}
      </style>

      <div style={styles.page}>
        <Sidebar />

        <main
          style={styles.main}
          className="qr-main"
        >
          <header
            style={styles.topbar}
            className="qr-topbar"
          >
            <div>
              <p style={styles.breadcrumb}>
                JNTUK Mess Portal › QR Management
              </p>

              <h1 style={styles.topbarTitle}>
                Generate Meal QR Code
              </h1>

              <p style={styles.topbarDescription}>
                Create time-limited QR codes for
                hostel meal sessions.
              </p>
            </div>

            <button
              type="button"
              style={styles.refreshButton}
              onClick={loadCurrentQR}
              disabled={loading || generating}
            >
              {loading
                ? "Loading..."
                : "↻ Refresh"}
            </button>
          </header>

          <div
            style={styles.content}
            className="qr-content"
          >
            {error && (
              <div style={styles.errorBox}>
                {error}
              </div>
            )}

            <section
              style={styles.statsGrid}
              className="qr-stats-grid"
            >
              <div style={styles.statCard}>
                <div style={styles.statIcon}>
                  ▣
                </div>

                <div>
                  <p style={styles.statLabel}>
                    CURRENT QR
                  </p>

                  <h2 style={styles.statValue}>
                    {currentQR
                      ? "Available"
                      : "Unavailable"}
                  </h2>
                </div>
              </div>

              <div style={styles.statCard}>
                <div
                  style={{
                    ...styles.statIcon,
                    backgroundColor: currentQR
                      ? "#DDF5EA"
                      : "#FDE8E8",
                    color: currentQR
                      ? "#087A57"
                      : "#D64545",
                  }}
                >
                  ●
                </div>

                <div>
                  <p style={styles.statLabel}>
                    QR STATUS
                  </p>

                  <h2 style={styles.statValue}>
                    {currentQR
                      ? "Active"
                      : "Inactive"}
                  </h2>
                </div>
              </div>

              <div style={styles.statCard}>
                <div
                  style={{
                    ...styles.statIcon,
                    backgroundColor: "#E8EDF8",
                    color: "#315DA8",
                  }}
                >
                  ◷
                </div>

                <div>
                  <p style={styles.statLabel}>
                    CURRENT SESSION
                  </p>

                  <h2 style={styles.statValue}>
                    {currentQR
                      ? formatSession(
                          currentQR.session
                        )
                      : "-"}
                  </h2>
                </div>
              </div>
            </section>

            <section
              style={styles.grid}
              className="qr-main-grid"
            >
              <div style={styles.card}>
                <p style={styles.sectionLabel}>
                  NEW SESSION QR
                </p>

                <h2 style={styles.cardTitle}>
                  Generate QR Code
                </h2>

                <form
                  onSubmit={handleGenerateQR}
                  style={styles.form}
                >
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>
                      Date
                    </label>

                    <input
                      type="date"
                      value={form.date}
                      onChange={(event) =>
                        handleChange(
                          "date",
                          event.target.value
                        )
                      }
                      style={styles.input}
                      required
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label style={styles.label}>
                      Meal Session
                    </label>

                    <select
                      value={form.session}
                      onChange={(event) =>
                        handleChange(
                          "session",
                          event.target.value
                        )
                      }
                      style={styles.input}
                      required
                    >
                      {MEAL_SESSIONS.map(
                        (session) => (
                          <option
                            key={session.value}
                            value={session.value}
                          >
                            {session.label}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div
                    style={styles.timeGrid}
                    className="qr-time-grid"
                  >
                    <div style={styles.inputGroup}>
                      <label style={styles.label}>
                        Start Time
                      </label>

                      <input
                        type="time"
                        value={form.startTime}
                        onChange={(event) =>
                          handleChange(
                            "startTime",
                            event.target.value
                          )
                        }
                        style={styles.input}
                        required
                      />
                    </div>

                    <div style={styles.inputGroup}>
                      <label style={styles.label}>
                        End Time
                      </label>

                      <input
                        type="time"
                        value={form.endTime}
                        onChange={(event) =>
                          handleChange(
                            "endTime",
                            event.target.value
                          )
                        }
                        style={styles.input}
                        required
                      />
                    </div>
                  </div>

                  <label style={styles.checkboxCard}>
                    <input
                      type="checkbox"
                      checked={
                        form.requireMealSelection
                      }
                      onChange={(event) =>
                        handleChange(
                          "requireMealSelection",
                          event.target.checked
                        )
                      }
                      style={styles.checkbox}
                    />

                    <div>
                      <strong>
                        Require meal selection
                      </strong>

                      <p style={styles.checkboxText}>
                        Students must select their
                        meal while scanning.
                      </p>
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={generating}
                    style={{
                      ...styles.generateButton,
                      opacity:
                        generating ? 0.7 : 1,
                      cursor: generating
                        ? "not-allowed"
                        : "pointer",
                    }}
                  >
                    {generating
                      ? "Generating QR..."
                      : "Generate QR Code"}
                  </button>
                </form>
              </div>

              <div style={styles.card}>
                <div style={styles.currentHeader}>
                  <div>
                    <p style={styles.sectionLabel}>
                      CURRENT QR
                    </p>

                    <h2 style={styles.cardTitle}>
                      Active Meal QR
                    </h2>
                  </div>

                  <span
                    style={
                      currentQR
                        ? styles.activeBadge
                        : styles.inactiveBadge
                    }
                  >
                    {currentQR
                      ? "ACTIVE"
                      : "INACTIVE"}
                  </span>
                </div>

                {loading ? (
                  <div style={styles.loadingBox}>
                    Loading QR...
                  </div>
                ) : currentQR ? (
                  <>
                    <div
                      style={
                        styles.sessionInformation
                      }
                    >
                      <div
                        style={
                          styles.sessionIcon
                        }
                      >
                        {selectedSession.icon}
                      </div>

                      <div>
                        <h3
                          style={
                            styles.sessionTitle
                          }
                        >
                          {formatSession(
                            currentQR.session
                          )}
                        </h3>

                        <p
                          style={
                            styles.sessionDate
                          }
                        >
                          {formatDate(
                            currentQR.date
                          )}
                        </p>
                      </div>
                    </div>

                    <div
                      style={
                        styles.qrContainer
                      }
                    >
                      {currentQR.qrImage ? (
                        <img
                          key={
                            currentQR.qrImage
                          }
                          src={
                            currentQR.qrImage
                          }
                          alt="Meal QR Code"
                          style={{
                            ...styles.qrImage,
                            cursor: "pointer",
                          }}
                          onClick={() =>
                            setShowQRModal(true)
                          }
                        />
                      ) : (
                        <div
                          style={
                            styles.noImageBox
                          }
                        >
                          QR image unavailable
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setShowQRModal(true)
                      }
                      style={
                        styles.expandButton
                      }
                    >
                      ⛶ View Large QR Code
                    </button>

                    <div
                      style={styles.qrDetails}
                      className="qr-details"
                    >
                      <div
                        style={
                          styles.detailCard
                        }
                      >
                        <p
                          style={
                            styles.detailLabel
                          }
                        >
                          START
                        </p>

                        <p
                          style={
                            styles.detailValue
                          }
                        >
                          {formatTime(
                            currentQR.startTime
                          )}
                        </p>
                      </div>

                      <div
                        style={
                          styles.detailCard
                        }
                      >
                        <p
                          style={
                            styles.detailLabel
                          }
                        >
                          END
                        </p>

                        <p
                          style={
                            styles.detailValue
                          }
                        >
                          {formatTime(
                            currentQR.endTime
                          )}
                        </p>
                      </div>

                      <div
                        style={
                          styles.detailCard
                        }
                      >
                        <p
                          style={
                            styles.detailLabel
                          }
                        >
                          MEAL SELECTION
                        </p>

                        <p
                          style={
                            styles.detailValue
                          }
                        >
                          {currentQR.requireMealSelection
                            ? "Required"
                            : "Not Required"}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={styles.emptyBox}>
                    <div
                      style={styles.emptyIcon}
                    >
                      ▣
                    </div>

                    <h3>
                      No Active QR
                    </h3>

                    <p>
                      Generate a QR code for a meal
                      session.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>

        {showQRModal &&
          currentQR &&
          currentQR.qrImage && (
            <div
              style={styles.modalOverlay}
              onClick={() =>
                setShowQRModal(false)
              }
            >
              <div
                style={styles.modal}
                onClick={(event) =>
                  event.stopPropagation()
                }
              >
                <button
                  type="button"
                  onClick={() =>
                    setShowQRModal(false)
                  }
                  style={styles.closeButton}
                  aria-label="Close QR"
                >
                  ×
                </button>

                <div style={styles.modalHeader}>
                  <h2 style={styles.modalTitle}>
                    Meal QR Code
                  </h2>

                  <p
                    style={
                      styles.modalSubtitle
                    }
                  >
                    Scan this QR code to mark your
                    meal attendance
                  </p>
                </div>

                <div style={styles.largeQRBox}>
                  <img
                    src={currentQR.qrImage}
                    alt="Large Meal QR Code"
                    style={
                      styles.largeQRImage
                    }
                  />
                </div>

                <div
                  style={
                    styles.modalSession
                  }
                >
                  <span
                    style={
                      styles.modalSessionIcon
                    }
                  >
                    {selectedSession.icon}
                  </span>

                  <span>
                    {formatSession(
                      currentQR.session
                    )}
                  </span>
                </div>

                <p
                  style={
                    styles.modalDateTime
                  }
                >
                  {formatDate(
                    currentQR.date
                  )}
                  {" | "}
                  {formatTime(
                    currentQR.startTime
                  )}
                  {" - "}
                  {formatTime(
                    currentQR.endTime
                  )}
                </p>

                <p style={styles.scanText}>
                  Keep this QR code visible for
                  students to scan.
                </p>
              </div>
            </div>
          )}
      </div>
    </>
  );
}

function getTodayDate() {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDefaultStartTime() {
  const date = new Date();

  const hours = String(
    date.getHours()
  ).padStart(2, "0");

  const minutes = String(
    date.getMinutes()
  ).padStart(2, "0");

  return `${hours}:${minutes}`;
}

function getDefaultEndTime() {
  const date = new Date();

  date.setHours(
    date.getHours() + 1
  );

  const hours = String(
    date.getHours()
  ).padStart(2, "0");

  const minutes = String(
    date.getMinutes()
  ).padStart(2, "0");

  return `${hours}:${minutes}`;
}

function combineDateAndTime(date, time) {
  return new Date(
    `${date}T${time}:00`
  ).toISOString();
}

function formatSession(session) {
  if (!session) return "-";

  return session
    .toLowerCase()
    .replace(
      /\b\w/g,
      (letter) => letter.toUpperCase()
    );
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

function formatTime(value) {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleTimeString(
    "en-IN",
    {
      hour: "2-digit",
      minute: "2-digit",
    }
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
  },

  topbar: {
    minHeight: "110px",
    backgroundColor: "#FFFFFF",
    borderBottom: "1px solid #E8E9EE",
    padding: "18px 28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxSizing: "border-box",
  },

  breadcrumb: {
    margin: 0,
    color: "#737781",
    fontSize: "12px",
  },

  topbarTitle: {
    margin: "5px 0",
    fontSize: "28px",
  },

  topbarDescription: {
    margin: 0,
    color: "#68707C",
    fontSize: "13px",
  },

  refreshButton: {
    border: "none",
    backgroundColor: "#EEF1F6",
    padding: "11px 18px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
  },

  content: {
    padding: "28px",
  },

  errorBox: {
    backgroundColor: "#FDE8E8",
    color: "#D64545",
    padding: "14px",
    borderRadius: "10px",
    marginBottom: "20px",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(3, minmax(0, 1fr))",
    gap: "18px",
    marginBottom: "24px",
  },

  statCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E8E9EE",
    borderRadius: "15px",
    padding: "22px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  statIcon: {
    width: "52px",
    height: "52px",
    borderRadius: "14px",
    backgroundColor: "#E8EDF5",
    color: "#52627A",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "24px",
    flexShrink: 0,
  },

  statLabel: {
    margin: 0,
    fontSize: "10px",
    fontWeight: "800",
    color: "#737781",
    letterSpacing: "0.8px",
  },

  statValue: {
    margin: "7px 0 0",
    fontSize: "25px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },

  card: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E1E4EA",
    borderRadius: "18px",
    padding: "26px",
    minHeight: "500px",
    boxSizing: "border-box",
  },

  sectionLabel: {
    margin: 0,
    color: "#087A57",
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: "1px",
  },

  cardTitle: {
    margin: "8px 0 24px",
    fontSize: "22px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#343943",
  },

  input: {
    width: "100%",
    height: "52px",
    border: "1px solid #DDE1E8",
    borderRadius: "10px",
    padding: "0 14px",
    fontSize: "14px",
    backgroundColor: "#FFFFFF",
    boxSizing: "border-box",
    outline: "none",
  },

  timeGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "15px",
  },

  checkboxCard: {
    backgroundColor: "#F4F6FA",
    padding: "17px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "flex-start",
    gap: "13px",
    cursor: "pointer",
  },

  checkbox: {
    marginTop: "4px",
  },

  checkboxText: {
    margin: "7px 0 0",
    fontSize: "12px",
    color: "#68707C",
  },

  generateButton: {
    height: "55px",
    border: "none",
    borderRadius: "10px",
    backgroundColor: "#087A57",
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: "14px",
  },

  currentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  activeBadge: {
    backgroundColor: "#DDF5EA",
    color: "#087A57",
    padding: "8px 13px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: "800",
  },

  inactiveBadge: {
    backgroundColor: "#FDE8E8",
    color: "#D64545",
    padding: "8px 13px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: "800",
  },

  sessionInformation: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    marginBottom: "20px",
  },

  sessionIcon: {
    width: "55px",
    height: "55px",
    backgroundColor: "#FFF3D9",
    borderRadius: "15px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "25px",
  },

  sessionTitle: {
    margin: 0,
    fontSize: "20px",
  },

  sessionDate: {
    margin: "5px 0 0",
    color: "#68707C",
    fontSize: "13px",
  },

  qrContainer: {
    display: "flex",
    justifyContent: "center",
    margin: "20px 0",
  },

  qrImage: {
    width: "260px",
    height: "260px",
    objectFit: "contain",
    border: "1px solid #E8E9EE",
    borderRadius: "18px",
    padding: "18px",
    backgroundColor: "#FFFFFF",
    boxSizing: "border-box",
  },

  noImageBox: {
    width: "260px",
    height: "260px",
    border: "1px solid #E8E9EE",
    borderRadius: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#737781",
  },

  expandButton: {
    width: "100%",
    height: "45px",
    border: "1px solid #087A57",
    borderRadius: "10px",
    backgroundColor: "#FFFFFF",
    color: "#087A57",
    fontWeight: "800",
    cursor: "pointer",
    marginBottom: "20px",
  },

  qrDetails: {
    display: "grid",
    gridTemplateColumns:
      "repeat(3, 1fr)",
    gap: "12px",
    marginTop: "5px",
  },

  detailCard: {
    backgroundColor: "#F3F5F9",
    padding: "14px",
    borderRadius: "11px",
  },

  detailLabel: {
    margin: 0,
    fontSize: "9px",
    fontWeight: "800",
    letterSpacing: "0.8px",
    color: "#737781",
  },

  detailValue: {
    margin: "7px 0 0",
    fontSize: "12px",
    fontWeight: "700",
    color: "#07162D",
  },

  loadingBox: {
    minHeight: "350px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#737781",
  },

  emptyBox: {
    minHeight: "350px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#737781",
  },

  emptyIcon: {
    fontSize: "50px",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 9999,
    backgroundColor:
      "rgba(7, 22, 45, 0.55)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter:
      "blur(8px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    boxSizing: "border-box",
  },

  modal: {
    position: "relative",
    width: "min(540px, 95vw)",
    maxHeight: "95vh",
    overflowY: "auto",
    backgroundColor: "#FFFFFF",
    borderRadius: "24px",
    padding: "32px",
    boxSizing: "border-box",
    textAlign: "center",
    boxShadow:
      "0 25px 80px rgba(0, 0, 0, 0.35)",
    animation:
      "qrModalAppear 0.25s ease-out",
  },

  closeButton: {
    position: "absolute",
    top: "16px",
    right: "16px",
    width: "46px",
    height: "46px",
    borderRadius: "50%",
    border: "none",
    backgroundColor: "#F1F3F6",
    color: "#344054",
    fontSize: "30px",
    lineHeight: "40px",
    cursor: "pointer",
  },

  modalHeader: {
    paddingRight: "35px",
    paddingLeft: "35px",
  },

  modalTitle: {
    margin: "0 0 8px",
    fontSize: "25px",
    color: "#07162D",
  },

  modalSubtitle: {
    margin: 0,
    color: "#68707C",
    fontSize: "14px",
  },

  largeQRBox: {
    width: "100%",
    margin: "24px auto 18px",
    padding: "22px",
    backgroundColor: "#FFFFFF",
    borderRadius: "20px",
    boxSizing: "border-box",
    boxShadow:
      "0 10px 35px rgba(7, 22, 45, 0.12)",
    border: "1px solid #E6E9EF",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  largeQRImage: {
    width: "100%",
    maxWidth: "430px",
    aspectRatio: "1 / 1",
    objectFit: "contain",
    display: "block",
  },

  modalSession: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    fontSize: "21px",
    fontWeight: "800",
    color: "#07162D",
    marginTop: "8px",
  },

  modalSessionIcon: {
    fontSize: "24px",
  },

  modalDateTime: {
    margin: "8px 0 0",
    color: "#68707C",
    fontSize: "14px",
    fontWeight: "600",
  },

  scanText: {
    margin: "18px 0 0",
    color: "#087A57",
    fontSize: "12px",
    fontWeight: "700",
  },
};