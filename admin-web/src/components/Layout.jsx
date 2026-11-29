import React from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";

export default function Layout() {
  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
      }}
    >
      <Sidebar />

      <main
        style={{
          flex: 1,
          backgroundColor: "#F7F8FD",
          minWidth: 0,
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}