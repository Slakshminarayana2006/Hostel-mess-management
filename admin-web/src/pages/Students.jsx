import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

const COURSES = [
  "B.TECH",
  "M.TECH",
  "MCA",
  "PHARMACY",
];

const BRANCHES = [
  "CSE",
  "ECE",
  "EEE",
  "MECH",
  "CIVIL",
  "IT",
  "AI_DS",
  "AI_ML",
  "PHARMACY",
];

const YEARS = [
  "1",
  "2",
  "3",
  "4",
];

export default function Students() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({});

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");

  const [page, setPage] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] =
    useState(false);

  const [selectedStudent, setSelectedStudent] =
    useState(null);

  const [newPassword, setNewPassword] = useState("");

  const [form, setForm] = useState({
    name: "",
    rollNo: "",
    password: "",
    course: "",
    branch: "",
    year: "",
    hostel: "",
    roomNo: "",
    phone: "",
  });

  const getAuthConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  useEffect(() => {
    loadStudents();
  }, [
    page,
    statusFilter,
    courseFilter,
    branchFilter,
    yearFilter,
  ]);

  const loadStudents = async (
    searchValue = search
  ) => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 10,
      };

      if (searchValue.trim()) {
        params.search = searchValue.trim();
      }

      if (statusFilter !== "all") {
        params.isActive =
          statusFilter === "active";
      }

      if (courseFilter !== "all") {
        params.course = courseFilter;
      }

      if (branchFilter !== "all") {
        params.branch = branchFilter;
      }

      if (yearFilter !== "all") {
        params.year = yearFilter;
      }

      const response = await api.get(
        "/admin/students",
        {
          ...getAuthConfig(),
          params,
        }
      );

      setStudents(
        response.data.students || []
      );

      setPagination(
        response.data.pagination || {}
      );
    } catch (err) {
      console.log(
        "Students Error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
          "Unable to load students"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);

    clearTimeout(window.studentSearchTimer);

    window.studentSearchTimer = setTimeout(() => {
      loadStudents(value);
    }, 400);
  };

  const resetForm = () => {
    setForm({
      name: "",
      rollNo: "",
      password: "",
      course: "",
      branch: "",
      year: "",
      hostel: "",
      roomNo: "",
      phone: "",
    });

    setSelectedStudent(null);
  };

  const handleInputChange = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddStudent = async (event) => {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.rollNo.trim() ||
      !form.password ||
      !form.course ||
      !form.branch ||
      !form.year
    ) {
      alert(
        "Name, Roll Number, Password, Course, Branch and Year are required"
      );
      return;
    }

    try {
      setActionLoading(true);

      const response = await api.post(
        "/admin/student",
        {
          ...form,
          name: form.name.trim(),
          rollNo: form.rollNo
            .trim()
            .toUpperCase(),
        },
        getAuthConfig()
      );

      alert(
        response.data.message ||
          "Student added successfully"
      );

      setShowAddModal(false);
      resetForm();

      setPage(1);
      loadStudents();
    } catch (err) {
      console.log(
        "Add Student Error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          "Unable to add student"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const openEditModal = async (student) => {
    try {
      setActionLoading(true);

      const response = await api.get(
        `/admin/student/${student._id}`,
        getAuthConfig()
      );

      const studentData =
        response.data.student || student;

      setSelectedStudent(studentData);

      setForm({
        name: studentData.name || "",
        rollNo: studentData.rollNo || "",
        password: "",
        course: studentData.course || "",
        branch: studentData.branch || "",
        year: studentData.year
          ? String(studentData.year)
          : "",
        hostel: studentData.hostel || "",
        roomNo: studentData.roomNo || "",
        phone: studentData.phone || "",
      });

      setShowEditModal(true);
    } catch (err) {
      console.log(
        "Get Student Error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          "Unable to load student details"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStudent = async (event) => {
    event.preventDefault();

    if (!selectedStudent) return;

    if (
      !form.name.trim() ||
      !form.course ||
      !form.branch ||
      !form.year
    ) {
      alert(
        "Name, Course, Branch and Year are required"
      );
      return;
    }

    try {
      setActionLoading(true);

      const response = await api.put(
        `/admin/student/${selectedStudent._id}`,
        {
          name: form.name.trim(),
          course: form.course,
          branch: form.branch,
          year: form.year,
          hostel: form.hostel,
          roomNo: form.roomNo,
          phone: form.phone,
        },
        getAuthConfig()
      );

      alert(
        response.data.message ||
          "Student updated successfully"
      );

      setShowEditModal(false);
      resetForm();

      loadStudents();
    } catch (err) {
      console.log(
        "Update Student Error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          "Unable to update student"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (student) => {
    const action = student.isActive
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${student.name}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const response = await api.put(
        `/admin/student/${student._id}/status`,
        {
          isActive: !student.isActive,
        },
        getAuthConfig()
      );

      alert(
        response.data.message ||
          "Student status updated successfully"
      );

      loadStudents();
    } catch (err) {
      console.log(
        "Status Update Error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          "Unable to update student status"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeactivate = async (student) => {
    const confirmed = window.confirm(
      `Deactivate ${student.name}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const response = await api.delete(
        `/admin/student/${student._id}`,
        getAuthConfig()
      );

      alert(
        response.data.message ||
          "Student deactivated successfully"
      );

      loadStudents();
    } catch (err) {
      console.log(
        "Deactivate Student Error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          "Unable to deactivate student"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const openPasswordModal = (student) => {
    setSelectedStudent(student);
    setNewPassword("");
    setShowPasswordModal(true);
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();

    if (!selectedStudent) return;

    if (!newPassword.trim()) {
      alert("Please enter a new password");
      return;
    }

    try {
      setActionLoading(true);

      const response = await api.put(
        `/admin/student/${selectedStudent._id}/reset-password`,
        {
          password: newPassword,
        },
        getAuthConfig()
      );

      alert(
        response.data.message ||
          "Password reset successfully"
      );

      setShowPasswordModal(false);
      setNewPassword("");
      setSelectedStudent(null);
    } catch (err) {
      console.log(
        "Reset Password Error:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          "Unable to reset password"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const totalStudents =
    pagination.totalRecords || 0;

  const activeStudents =
    students.filter(
      (student) => student.isActive
    ).length;

  const inactiveStudents =
    students.filter(
      (student) => !student.isActive
    ).length;

  return (
    <div style={styles.page}>
      <Sidebar />

      <main style={styles.main}>
        <header style={styles.topbar}>
          <div>
            <p style={styles.breadcrumb}>
              Hostel Operations › Students
            </p>

            <h1 style={styles.topbarTitle}>
              Student Management
            </h1>
          </div>

          <button
            style={styles.addButton}
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
          >
            ＋ Add Student
          </button>
        </header>

        <div style={styles.content}>
          {error && (
            <div style={styles.errorBox}>
              {error}
            </div>
          )}

          <section style={styles.headerSection}>
            <div>
              <p style={styles.sectionLabel}>
                STUDENT DIRECTORY
              </p>

              <h2 style={styles.pageTitle}>
                Manage Hostel Students
              </h2>

              <p style={styles.pageDescription}>
                Manage students course-wise,
                branch-wise and year-wise.
              </p>
            </div>
          </section>

          <section style={styles.statsGrid}>
            <div style={styles.statCard}>
              <div style={styles.statIcon}>
                ♙
              </div>

              <div>
                <p style={styles.statLabel}>
                  TOTAL STUDENTS
                </p>

                <h2 style={styles.statValue}>
                  {totalStudents}
                </h2>
              </div>
            </div>

            <div style={styles.statCard}>
              <div
                style={{
                  ...styles.statIcon,
                  backgroundColor: "#CDEFE3",
                  color: "#087A57",
                }}
              >
                ✓
              </div>

              <div>
                <p style={styles.statLabel}>
                  ACTIVE ON THIS PAGE
                </p>

                <h2 style={styles.statValue}>
                  {activeStudents}
                </h2>
              </div>
            </div>

            <div style={styles.statCard}>
              <div
                style={{
                  ...styles.statIcon,
                  backgroundColor: "#F1E5E5",
                  color: "#D64545",
                }}
              >
                ⊘
              </div>

              <div>
                <p style={styles.statLabel}>
                  INACTIVE ON THIS PAGE
                </p>

                <h2 style={styles.statValue}>
                  {inactiveStudents}
                </h2>
              </div>
            </div>
          </section>

          <section style={styles.filterCard}>
            <div style={styles.searchBox}>
              <span>⌕</span>

              <input
                style={styles.searchInput}
                placeholder="Search by name or roll number..."
                value={search}
                onChange={(event) =>
                  handleSearch(event.target.value)
                }
              />
            </div>

            <select
              style={styles.filterSelect}
              value={courseFilter}
              onChange={(event) => {
                setCourseFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">
                All Courses
              </option>

              {COURSES.map((course) => (
                <option
                  key={course}
                  value={course}
                >
                  {course}
                </option>
              ))}
            </select>

            <select
              style={styles.filterSelect}
              value={branchFilter}
              onChange={(event) => {
                setBranchFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">
                All Branches
              </option>

              {BRANCHES.map((branch) => (
                <option
                  key={branch}
                  value={branch}
                >
                  {branch}
                </option>
              ))}
            </select>

            <select
              style={styles.filterSelect}
              value={yearFilter}
              onChange={(event) => {
                setYearFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">
                All Years
              </option>

              {YEARS.map((year) => (
                <option
                  key={year}
                  value={year}
                >
                  Year {year}
                </option>
              ))}
            </select>

            <select
              style={styles.filterSelect}
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(
                  event.target.value
                );

                setPage(1);
              }}
            >
              <option value="all">
                All Status
              </option>

              <option value="active">
                Active
              </option>

              <option value="inactive">
                Inactive
              </option>
            </select>

            <button
              style={styles.refreshButton}
              onClick={() =>
                loadStudents()
              }
            >
              ↻ Refresh
            </button>
          </section>

          <section style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <div>
                <h2 style={styles.tableTitle}>
                  Students
                </h2>

                <p style={styles.tableSubtitle}>
                  {totalStudents} student records
                  available
                </p>
              </div>
            </div>

            {loading ? (
              <div style={styles.loadingBox}>
                <div style={styles.spinner}></div>

                <p>Loading students...</p>
              </div>
            ) : students.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>
                  ♙
                </div>

                <h3>No Students Found</h3>

                <p>
                  Try changing your search or
                  filters.
                </p>
              </div>
            ) : (
              <>
                <div style={styles.tableWrapper}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>
                          STUDENT
                        </th>

                        <th style={styles.th}>
                          ROLL NUMBER
                        </th>

                        <th style={styles.th}>
                          COURSE
                        </th>

                        <th style={styles.th}>
                          BRANCH
                        </th>

                        <th style={styles.th}>
                          YEAR
                        </th>

                        <th style={styles.th}>
                          HOSTEL
                        </th>

                        <th style={styles.th}>
                          ROOM
                        </th>

                        <th style={styles.th}>
                          PHONE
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
                      {students.map(
                        (student) => (
                          <tr
                            key={student._id}
                            style={styles.tr}
                          >
                            <td style={styles.td}>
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
                                    ?.toUpperCase()}
                                </div>

                                <p
                                  style={
                                    styles.studentName
                                  }
                                >
                                  {student.name}
                                </p>
                              </div>
                            </td>

                            <td
                              style={{
                                ...styles.td,
                                fontWeight: "600",
                              }}
                            >
                              {student.rollNo}
                            </td>

                            <td style={styles.td}>
                              {student.course || "-"}
                            </td>

                            <td style={styles.td}>
                              {student.branch || "-"}
                            </td>

                            <td style={styles.td}>
                              {student.year
                                ? `Year ${student.year}`
                                : "-"}
                            </td>

                            <td style={styles.td}>
                              {student.hostel ||
                                "-"}
                            </td>

                            <td style={styles.td}>
                              {student.roomNo ||
                                "-"}
                            </td>

                            <td style={styles.td}>
                              {student.phone ||
                                "-"}
                            </td>

                            <td style={styles.td}>
                              <span
                                style={
                                  student.isActive
                                    ? styles.activeBadge
                                    : styles.inactiveBadge
                                }
                              >
                                {student.isActive
                                  ? "Active"
                                  : "Inactive"}
                              </span>
                            </td>

                            <td style={styles.td}>
                              <div
                                style={
                                  styles.actions
                                }
                              >
                                <button
                                  style={
                                    styles.editButton
                                  }
                                  onClick={() =>
                                    openEditModal(
                                      student
                                    )
                                  }
                                >
                                  Edit
                                </button>

                                <button
                                  style={
                                    styles.passwordButton
                                  }
                                  onClick={() =>
                                    openPasswordModal(
                                      student
                                    )
                                  }
                                >
                                  Password
                                </button>

                                <button
                                  style={
                                    styles.statusButton
                                  }
                                  onClick={() =>
                                    handleToggleStatus(
                                      student
                                    )
                                  }
                                >
                                  {student.isActive
                                    ? "Deactivate"
                                    : "Activate"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>

                <div style={styles.pagination}>
                  <button
                    style={
                      pagination.hasPreviousPage
                        ? styles.pageButton
                        : styles.disabledPageButton
                    }
                    disabled={
                      !pagination.hasPreviousPage
                    }
                    onClick={() =>
                      setPage(
                        (previous) =>
                          previous - 1
                      )
                    }
                  >
                    ← Previous
                  </button>

                  <span style={styles.pageInfo}>
                    Page{" "}
                    {pagination.currentPage || 1}{" "}
                    of{" "}
                    {pagination.totalPages || 1}
                  </span>

                  <button
                    style={
                      pagination.hasNextPage
                        ? styles.pageButton
                        : styles.disabledPageButton
                    }
                    disabled={
                      !pagination.hasNextPage
                    }
                    onClick={() =>
                      setPage(
                        (previous) =>
                          previous + 1
                      )
                    }
                  >
                    Next →
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      {showAddModal && (
        <Modal>
          <div style={styles.modalHeader}>
            <div>
              <p style={styles.modalSmallTitle}>
                NEW STUDENT
              </p>

              <h2 style={styles.modalTitle}>
                Add Student
              </h2>
            </div>

            <button
              style={styles.closeButton}
              onClick={() => {
                setShowAddModal(false);
                resetForm();
              }}
            >
              ×
            </button>
          </div>

          <form
            onSubmit={handleAddStudent}
            style={styles.form}
          >
            <Input
              label="Full Name *"
              value={form.name}
              onChange={(value) =>
                handleInputChange(
                  "name",
                  value
                )
              }
              placeholder="Enter student name"
            />

            <Input
              label="Roll Number *"
              value={form.rollNo}
              onChange={(value) =>
                handleInputChange(
                  "rollNo",
                  value.toUpperCase()
                )
              }
              placeholder="Enter roll number"
            />

            <Input
              label="Password *"
              type="password"
              value={form.password}
              onChange={(value) =>
                handleInputChange(
                  "password",
                  value
                )
              }
              placeholder="Enter password"
            />

            <SelectInput
              label="Course *"
              value={form.course}
              onChange={(value) =>
                handleInputChange(
                  "course",
                  value
                )
              }
              options={COURSES}
              placeholder="Select course"
            />

            <SelectInput
              label="Branch *"
              value={form.branch}
              onChange={(value) =>
                handleInputChange(
                  "branch",
                  value
                )
              }
              options={BRANCHES}
              placeholder="Select branch"
            />

            <SelectInput
              label="Year *"
              value={form.year}
              onChange={(value) =>
                handleInputChange(
                  "year",
                  value
                )
              }
              options={YEARS}
              placeholder="Select year"
              formatOption={(year) =>
                `Year ${year}`
              }
            />

            <Input
              label="Hostel"
              value={form.hostel}
              onChange={(value) =>
                handleInputChange(
                  "hostel",
                  value
                )
              }
              placeholder="e.g. Block A"
            />

            <Input
              label="Room Number"
              value={form.roomNo}
              onChange={(value) =>
                handleInputChange(
                  "roomNo",
                  value
                )
              }
              placeholder="e.g. A-204"
            />

            <Input
              label="Phone Number"
              value={form.phone}
              onChange={(value) =>
                handleInputChange(
                  "phone",
                  value
                )
              }
              placeholder="Enter phone number"
            />

            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                style={styles.saveButton}
              >
                {actionLoading
                  ? "Adding..."
                  : "Add Student"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showEditModal && (
        <Modal>
          <div style={styles.modalHeader}>
            <div>
              <p style={styles.modalSmallTitle}>
                STUDENT PROFILE
              </p>

              <h2 style={styles.modalTitle}>
                Edit Student
              </h2>
            </div>

            <button
              style={styles.closeButton}
              onClick={() => {
                setShowEditModal(false);
                resetForm();
              }}
            >
              ×
            </button>
          </div>

          <form
            onSubmit={handleUpdateStudent}
            style={styles.form}
          >
            <Input
              label="Full Name"
              value={form.name}
              onChange={(value) =>
                handleInputChange(
                  "name",
                  value
                )
              }
            />

            <Input
              label="Roll Number"
              value={form.rollNo}
              disabled
            />

            <SelectInput
              label="Course"
              value={form.course}
              onChange={(value) =>
                handleInputChange(
                  "course",
                  value
                )
              }
              options={COURSES}
              placeholder="Select course"
            />

            <SelectInput
              label="Branch"
              value={form.branch}
              onChange={(value) =>
                handleInputChange(
                  "branch",
                  value
                )
              }
              options={BRANCHES}
              placeholder="Select branch"
            />

            <SelectInput
              label="Year"
              value={form.year}
              onChange={(value) =>
                handleInputChange(
                  "year",
                  value
                )
              }
              options={YEARS}
              placeholder="Select year"
              formatOption={(year) =>
                `Year ${year}`
              }
            />

            <Input
              label="Hostel"
              value={form.hostel}
              onChange={(value) =>
                handleInputChange(
                  "hostel",
                  value
                )
              }
            />

            <Input
              label="Room Number"
              value={form.roomNo}
              onChange={(value) =>
                handleInputChange(
                  "roomNo",
                  value
                )
              }
            />

            <Input
              label="Phone Number"
              value={form.phone}
              onChange={(value) =>
                handleInputChange(
                  "phone",
                  value
                )
              }
            />

            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={() => {
                  setShowEditModal(false);
                  resetForm();
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                style={styles.saveButton}
              >
                {actionLoading
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showPasswordModal && (
        <Modal>
          <div style={styles.modalHeader}>
            <div>
              <p style={styles.modalSmallTitle}>
                SECURITY
              </p>

              <h2 style={styles.modalTitle}>
                Reset Password
              </h2>
            </div>

            <button
              style={styles.closeButton}
              onClick={() => {
                setShowPasswordModal(false);
                setSelectedStudent(null);
              }}
            >
              ×
            </button>
          </div>

          <form
            onSubmit={handleResetPassword}
            style={styles.form}
          >
            <p style={styles.passwordDescription}>
              Set a new password for{" "}
              <strong>
                {selectedStudent?.name}
              </strong>
              .
            </p>

            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={setNewPassword}
              placeholder="Enter new password"
            />

            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={() => {
                  setShowPasswordModal(false);
                  setNewPassword("");
                  setSelectedStudent(null);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading}
                style={styles.saveButton}
              >
                {actionLoading
                  ? "Resetting..."
                  : "Reset Password"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ children }) {
  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        {children}
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
}) {
  return (
    <div style={styles.inputGroup}>
      <label style={styles.inputLabel}>
        {label}
      </label>

      <input
        type={type}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(event) =>
          onChange?.(event.target.value)
        }
        style={
          disabled
            ? styles.disabledInput
            : styles.input
        }
      />
    </div>
  );
}

function SelectInput({
  label,
  value,
  onChange,
  options = [],
  placeholder = "Select",
  formatOption,
}) {
  return (
    <div style={styles.inputGroup}>
      <label style={styles.inputLabel}>
        {label}
      </label>

      <select
        value={value}
        onChange={(event) =>
          onChange?.(event.target.value)
        }
        style={styles.selectInput}
      >
        <option value="">
          {placeholder}
        </option>

        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {formatOption
              ? formatOption(option)
              : option}
          </option>
        ))}
      </select>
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
    justifyContent: "space-between",
    alignItems: "center",

    padding: "0 28px",
    boxSizing: "border-box",
  },

  breadcrumb: {
    margin: 0,
    color: "#737781",
    fontSize: "12px",
  },

  topbarTitle: {
    margin: "5px 0 0",
    fontSize: "21px",
  },

  addButton: {
    border: "none",
    backgroundColor: "#07162D",
    color: "#FFFFFF",
    padding: "12px 18px",
    borderRadius: "9px",
    cursor: "pointer",
    fontSize: "14px",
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
  },

  headerSection: {
    marginBottom: "24px",
  },

  sectionLabel: {
    margin: 0,
    color: "#087A57",
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "1px",
  },

  pageTitle: {
    margin: "8px 0",
    fontSize: "28px",
  },

  pageDescription: {
    margin: 0,
    color: "#68707C",
    fontSize: "13px",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(3, minmax(0, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },

  statCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E8E9EE",
    borderRadius: "14px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  statIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    backgroundColor: "#E8EDF5",
    color: "#52627A",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },

  statLabel: {
    margin: 0,
    fontSize: "10px",
    fontWeight: "700",
    color: "#737781",
    letterSpacing: "0.7px",
  },

  statValue: {
    margin: "6px 0 0",
    fontSize: "27px",
  },

  filterCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E8E9EE",
    padding: "16px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },

  searchBox: {
    flex: "1 1 250px",
    height: "46px",
    backgroundColor: "#F3F5F9",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "0 15px",
    color: "#68707C",
  },

  searchInput: {
    width: "100%",
    border: "none",
    outline: "none",
    backgroundColor: "transparent",
    fontSize: "13px",
  },

  filterSelect: {
    height: "46px",
    border: "1px solid #E1E4EA",
    borderRadius: "10px",
    padding: "0 14px",
    backgroundColor: "#FFFFFF",
    color: "#343943",
    outline: "none",
    cursor: "pointer",
    fontSize: "12px",
  },

  refreshButton: {
    height: "46px",
    border: "none",
    borderRadius: "10px",
    backgroundColor: "#EEF1F6",
    color: "#343943",
    padding: "0 16px",
    cursor: "pointer",
    fontWeight: "600",
  },

  tableCard: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #E8E9EE",
    borderRadius: "16px",
    overflow: "hidden",
  },

  tableHeader: {
    padding: "20px",
    borderBottom: "1px solid #EEF0F4",
  },

  tableTitle: {
    margin: 0,
    fontSize: "17px",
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
    minWidth: "1350px",
    borderCollapse: "collapse",
  },

  th: {
    padding: "14px 20px",
    textAlign: "left",
    backgroundColor: "#F3F5F9",
    color: "#737781",
    fontSize: "10px",
    letterSpacing: "0.5px",
  },

  tr: {
    borderBottom: "1px solid #EEF0F4",
  },

  td: {
    padding: "16px 20px",
    fontSize: "12px",
    color: "#52627A",
    whiteSpace: "nowrap",
  },

  studentCell: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  avatar: {
    width: "36px",
    height: "36px",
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
    margin: 0,
    color: "#07162D",
    fontWeight: "700",
  },

  activeBadge: {
    backgroundColor: "#DDF5EA",
    color: "#087A57",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: "700",
  },

  inactiveBadge: {
    backgroundColor: "#FDE8E8",
    color: "#D64545",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: "700",
  },

  actions: {
    display: "flex",
    gap: "7px",
  },

  editButton: {
    border: "none",
    backgroundColor: "#EEF1F6",
    color: "#343943",
    padding: "7px 10px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "11px",
  },

  passwordButton: {
    border: "none",
    backgroundColor: "#FFF0D9",
    color: "#8A5700",
    padding: "7px 10px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "11px",
  },

  statusButton: {
    border: "none",
    backgroundColor: "#E8F5F0",
    color: "#087A57",
    padding: "7px 10px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "11px",
  },

  loadingBox: {
    padding: "70px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#68707C",
  },

  spinner: {
    width: "35px",
    height: "35px",
    border: "3px solid #E8F5F0",
    borderTop: "3px solid #087A57",
    borderRadius: "50%",
  },

  emptyState: {
    padding: "70px",
    textAlign: "center",
    color: "#737781",
  },

  emptyIcon: {
    fontSize: "40px",
    marginBottom: "10px",
  },

  pagination: {
    padding: "18px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  pageButton: {
    border: "1px solid #DDE1E8",
    backgroundColor: "#FFFFFF",
    padding: "9px 14px",
    borderRadius: "8px",
    cursor: "pointer",
  },

  disabledPageButton: {
    border: "1px solid #E8E9EE",
    backgroundColor: "#F5F6F8",
    padding: "9px 14px",
    borderRadius: "8px",
    color: "#B0B5BD",
    cursor: "not-allowed",
  },

  pageInfo: {
    fontSize: "12px",
    color: "#68707C",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(7,22,45,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 5000,
  },

  modal: {
    width: "100%",
    maxWidth: "500px",
    maxHeight: "90vh",
    overflowY: "auto",
    backgroundColor: "#FFFFFF",
    borderRadius: "18px",
    padding: "24px",
    boxShadow:
      "0 20px 60px rgba(0,0,0,0.25)",
  },

  modalHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: "22px",
  },

  modalSmallTitle: {
    margin: 0,
    color: "#087A57",
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: "1px",
  },

  modalTitle: {
    margin: "7px 0 0",
    fontSize: "23px",
  },

  closeButton: {
    width: "35px",
    height: "35px",
    border: "none",
    borderRadius: "50%",
    backgroundColor: "#F1F3F7",
    cursor: "pointer",
    fontSize: "23px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "17px",
  },

  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  inputLabel: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#343943",
  },

  input: {
    height: "45px",
    border: "1px solid #DDE1E8",
    borderRadius: "9px",
    padding: "0 13px",
    outline: "none",
    fontSize: "13px",
    boxSizing: "border-box",
  },

  selectInput: {
    height: "45px",
    border: "1px solid #DDE1E8",
    borderRadius: "9px",
    padding: "0 13px",
    outline: "none",
    fontSize: "13px",
    backgroundColor: "#FFFFFF",
    cursor: "pointer",
    boxSizing: "border-box",
  },

  disabledInput: {
    height: "45px",
    border: "1px solid #E5E7EB",
    borderRadius: "9px",
    padding: "0 13px",
    backgroundColor: "#F3F5F8",
    color: "#737781",
    fontSize: "13px",
    boxSizing: "border-box",
  },

  modalActions: {
    marginTop: "8px",
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
  },

  cancelButton: {
    border: "none",
    backgroundColor: "#EEF1F6",
    color: "#343943",
    padding: "11px 18px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "600",
  },

  saveButton: {
    border: "none",
    backgroundColor: "#087A57",
    color: "#FFFFFF",
    padding: "11px 18px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
  },

  passwordDescription: {
    margin: 0,
    color: "#68707C",
    fontSize: "13px",
    lineHeight: "1.6",
  },
};