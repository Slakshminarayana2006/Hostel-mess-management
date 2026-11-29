import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import image from '../assets/jntuk-logo.png'

export default function Sidebar({ pendingLeaves = 0 }) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: "▦",
    },
    {
      name: "Students",
      path: "/admin/students",
      icon: "♙",
    },
    {
      name: "Leave Requests",
      path: "/admin/leaves",
      icon: "▤",
      badge: pendingLeaves,
    },
    {
      name: "QR Management",
      path: "/admin/qr",
      icon: "▣",
    },
    {
      name: "Attendance",
      path: "/admin/attendance",
      icon: "☑",
    },
    {
      name: "Reports",
      path: "/admin/reports",
      icon: "▥",
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("admin");

    navigate("/");
  };

  return (
    <aside style={styles.sidebar}>
      <div>
        {/* BRAND */}

        <div style={styles.brand}>
          <div style={styles.logo}>
            <img style = {styles.logo}src={image} alt="" />
          </div>

          <div>
            <h2 style={styles.brandTitle}>
              JNTUK Mess
            </h2>

            <p style={styles.brandSubtitle}>
              PORTAL
            </p>
          </div>
        </div>

        {/* MENU */}

        <div style={styles.menu}>
          {menuItems.map((item) => {
            const isActive =
              location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                style={{
                  ...styles.menuItem,
                  ...(isActive
                    ? styles.activeMenuItem
                    : {}),
                }}
              >
                <span style={styles.menuIcon}>
                  {item.icon}
                </span>

                <span>
                  {item.name}
                </span>

                {item.badge > 0 && (
                  <span style={styles.notificationBadge}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* BOTTOM */}

      <div style={styles.sidebarBottom}>
        <div style={styles.onlineCard}>
          <div style={styles.onlineDot}></div>

          <div>
            <p style={styles.onlineTitle}>
              ONLINE
            </p>

            <p style={styles.onlineText}>
              JNTUK Mess Service Active
            </p>
          </div>
        </div>

        <button
          style={styles.signOutButton}
          onClick={handleLogout}
        >
          ↪ Sign Out
        </button>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: "245px",
    height: "100vh",
    backgroundColor: "#07162D",
    color: "#FFFFFF",

    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",

    padding: "25px 15px",

    boxSizing: "border-box",

    position: "fixed",
    top: 0,
    left: 0,

    zIndex: 100,
  },

  brand: {
    display: "flex",
    alignItems: "center",
    gap: "12px",

    padding: "0 10px 28px",
  },

  logo: {
    width: "46px",
    height: "42px",

    backgroundColor: "#FFFFFF",
    color: "#087A57",

    borderRadius: "50%",

    fontSize: "22px",
  },

  brandTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
  },

  brandSubtitle: {
    margin: "4px 0 0",

    fontSize: "10px",

    color: "#48C79B",

    letterSpacing: "1.2px",

    fontWeight: "700",
  },

  menu: {
    display: "flex",
    flexDirection: "column",

    gap: "7px",
  },

  menuItem: {
    width: "100%",

    border: "none",

    backgroundColor: "transparent",

    color: "#AAB5C5",

    padding: "14px 15px",

    borderRadius: "9px",

    cursor: "pointer",

    display: "flex",

    alignItems: "center",

    gap: "13px",

    textAlign: "left",

    fontSize: "15px",

    transition: "0.2s",

    boxSizing: "border-box",
  },

  activeMenuItem: {
    backgroundColor: "#087A57",

    color: "#FFFFFF",

    fontWeight: "700",
  },

  menuIcon: {
    width: "20px",

    textAlign: "center",

    fontSize: "17px",
  },

  notificationBadge: {
    marginLeft: "auto",

    minWidth: "23px",
    height: "23px",

    borderRadius: "20px",

    backgroundColor: "#FFB74D",

    color: "#07162D",

    display: "flex",

    alignItems: "center",

    justifyContent: "center",

    fontSize: "11px",

    fontWeight: "700",
  },

  sidebarBottom: {
    width: "100%",
  },

  onlineCard: {
    backgroundColor: "#E8EDF5",

    color: "#07162D",

    padding: "14px",

    borderRadius: "10px",

    display: "flex",

    gap: "9px",

    alignItems: "flex-start",
  },

  onlineDot: {
    width: "8px",
    height: "8px",

    borderRadius: "50%",

    backgroundColor: "#087A57",

    marginTop: "4px",
  },

  onlineTitle: {
    margin: 0,

    fontSize: "10px",

    fontWeight: "700",

    color: "#087A57",

    letterSpacing: "1px",
  },

  onlineText: {
    margin: "5px 0 0",

    fontSize: "10px",

    color: "#52627A",

    lineHeight: "1.4",
  },

  signOutButton: {
    width: "100%",

    marginTop: "15px",

    padding: "10px",

    border: "none",

    backgroundColor: "transparent",

    color: "#FF5C5C",

    cursor: "pointer",

    textAlign: "left",

    fontSize: "14px",

    fontWeight: "600",
  },
};