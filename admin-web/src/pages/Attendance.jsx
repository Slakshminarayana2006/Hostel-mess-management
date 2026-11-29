import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import Sidebar from "../components/Sidebar";
import api from "../services/api";


export default function Attendance() {

  const getToday = () => {

    const now =
      new Date();


    const year =
      now.getFullYear();


    const month =
      String(
        now.getMonth() + 1
      ).padStart(
        2,
        "0"
      );


    const day =
      String(
        now.getDate()
      ).padStart(
        2,
        "0"
      );


    return `${year}-${month}-${day}`;

  };


  const [
    selectedDate,
    setSelectedDate,
  ] =
    useState(
      getToday()
    );


  const [
    records,
    setRecords,
  ] =
    useState([]);


  const [
    headcount,
    setHeadcount,
  ] =
    useState([]);


  const [
    totalForDay,
    setTotalForDay,
  ] =
    useState(0);


  const [
    loading,
    setLoading,
  ] =
    useState(true);


  const [
    error,
    setError,
  ] =
    useState("");


  const [
    sessionFilter,
    setSessionFilter,
  ] =
    useState("all");


  const [
    courseFilter,
    setCourseFilter,
  ] =
    useState("all");


  const [
    branchFilter,
    setBranchFilter,
  ] =
    useState("all");


  const [
    yearFilter,
    setYearFilter,
  ] =
    useState("all");


  const [
    search,
    setSearch,
  ] =
    useState("");


  const getAuthConfig = () => {

    const token =
      localStorage.getItem(
        "token"
      );


    return {

      headers: {

        Authorization:
          `Bearer ${token}`,

      },

    };

  };


  useEffect(() => {

    loadAttendance();

  }, [
    selectedDate,
  ]);


  const loadAttendance =
    async () => {

      try {

        setLoading(true);

        setError("");


        const [

          attendanceResponse,

          headcountResponse,

        ] =
          await Promise.all([

            api.get(
              "/attendance/date",
              {

                ...getAuthConfig(),

                params: {

                  date:
                    selectedDate,

                },

              }
            ),

            api.get(
              "/attendance/report/headcount",
              {

                ...getAuthConfig(),

                params: {

                  date:
                    selectedDate,

                },

              }
            ),

          ]);


        setRecords(

          attendanceResponse.data
            .records || []

        );


        setHeadcount(

          headcountResponse.data
            .sessions || []

        );


        setTotalForDay(

          headcountResponse.data
            .totalForDay || 0

        );

      } catch (err) {

        console.log(

          "Attendance Error:",

          err.response?.data ||
            err.message

        );


        setError(

          err.response?.data
            ?.message ||

            "Unable to load attendance"

        );

      } finally {

        setLoading(false);

      }

    };


  const courses =
    useMemo(() => {

      return [

        ...new Set(

          records

            .map(

              (record) =>

                record.student
                  ?.course

            )

            .filter(Boolean)

        ),

      ].sort();

    }, [
      records,
    ]);


  const branches =
    useMemo(() => {

      return [

        ...new Set(

          records

            .filter(
              (record) =>

                courseFilter ===
                  "all" ||

                record.student
                  ?.course ===
                    courseFilter
            )

            .map(

              (record) =>

                record.student
                  ?.branch

            )

            .filter(Boolean)

        ),

      ].sort();

    }, [

      records,

      courseFilter,

    ]);


  const years =
    useMemo(() => {

      return [

        ...new Set(

          records

            .filter(
              (record) => {

                const student =
                  record.student ||
                  {};


                const courseMatch =

                  courseFilter ===
                    "all" ||

                  student.course ===
                    courseFilter;


                const branchMatch =

                  branchFilter ===
                    "all" ||

                  student.branch ===
                    branchFilter;


                return (

                  courseMatch &&

                  branchMatch

                );

              }
            )

            .map(

              (record) =>

                record.student
                  ?.year

            )

            .filter(

              (year) =>

                year !==
                  undefined &&

                year !==
                  null &&

                year !== ""

            )

        ),

      ].sort(

        (a, b) =>
          Number(a) -
          Number(b)

      );

    }, [

      records,

      courseFilter,

      branchFilter,

    ]);


  const getSessionData =
    (sessionName) => {

      return (

        headcount.find(

          (item) =>

            item.session
              ?.toLowerCase() ===

            sessionName
              .toLowerCase()

        ) || {

          total: 0,

          veg: 0,

          nonVeg: 0,

          unspecified: 0,

        }

      );

    };


  const breakfast =
    getSessionData(
      "BREAKFAST"
    );


  const lunch =
    getSessionData(
      "LUNCH"
    );


  const dinner =
    getSessionData(
      "DINNER"
    );


  const filteredRecords =
    records.filter(
      (record) => {

        const student =
          record.student ||
          {};


        const studentName =

          student.name
            ?.toLowerCase() ||

          "";


        const rollNo =

          student.rollNo
            ?.toLowerCase() ||

          "";


        const searchValue =

          search
            .toLowerCase();


        const matchesSearch =

          studentName.includes(
            searchValue
          ) ||

          rollNo.includes(
            searchValue
          );


        const matchesSession =

          sessionFilter ===
            "all" ||

          record.session ===
            sessionFilter;


        const matchesCourse =

          courseFilter ===
            "all" ||

          student.course ===
            courseFilter;


        const matchesBranch =

          branchFilter ===
            "all" ||

          student.branch ===
            branchFilter;


        const matchesYear =

          yearFilter ===
            "all" ||

          String(
            student.year
          ) ===

          String(
            yearFilter
          );


        return (

          matchesSearch &&

          matchesSession &&

          matchesCourse &&

          matchesBranch &&

          matchesYear

        );

      }
    );


  const formatSession =
    (session) => {

      if (!session) {
        return "-";
      }


      return (

        session
          .charAt(0)
          .toUpperCase() +

        session
          .slice(1)
          .toLowerCase()

      );

    };


  const formatMealType =
    (mealType) => {

      if (!mealType) {

        return (
          "Not Selected"
        );

      }


      return (

        mealType
          .charAt(0)
          .toUpperCase() +

        mealType
          .slice(1)
          .toLowerCase()

      );

    };


  const handleCourseChange =
    (value) => {

      setCourseFilter(
        value
      );

      setBranchFilter(
        "all"
      );

      setYearFilter(
        "all"
      );

    };


  const handleBranchChange =
    (value) => {

      setBranchFilter(
        value
      );

      setYearFilter(
        "all"
      );

    };


  const resetFilters =
    () => {

      setSearch("");

      setSessionFilter(
        "all"
      );

      setCourseFilter(
        "all"
      );

      setBranchFilter(
        "all"
      );

      setYearFilter(
        "all"
      );

    };


  return (

    <div style={styles.page}>

      <Sidebar />


      <main style={styles.main}>


        <header
          style={styles.topbar}
        >

          <div>

            <p
              style={
                styles.breadcrumb
              }
            >
              Hostel Operations › Attendance
            </p>


            <h1
              style={
                styles.topbarTitle
              }
            >
              Attendance Management
            </h1>

          </div>


          <button

            style={
              styles.refreshButton
            }

            onClick={
              loadAttendance
            }

          >
            ↻ Refresh
          </button>

        </header>


        <div
          style={
            styles.content
          }
        >


          {
            error && (

              <div
                style={
                  styles.errorBox
                }
              >
                {error}
              </div>

            )
          }


          {/* PAGE HEADER */}

          <section
            style={
              styles.headerSection
            }
          >

            <div>

              <p
                style={
                  styles.sectionLabel
                }
              >
                DAILY ATTENDANCE
              </p>


              <h2
                style={
                  styles.pageTitle
                }
              >
                Meal Attendance Overview
              </h2>


              <p
                style={
                  styles.pageDescription
                }
              >
                Monitor student meal attendance,
                session headcount and mess usage.
              </p>

            </div>

          </section>


          {/* DATE FILTER */}

          <section
            style={
              styles.dateCard
            }
          >

            <div>

              <p
                style={
                  styles.dateLabel
                }
              >
                SELECT DATE
              </p>


              <input

                type="date"

                value={
                  selectedDate
                }

                onChange={
                  (event) =>

                    setSelectedDate(
                      event.target.value
                    )
                }

                style={
                  styles.dateInput
                }

              />

            </div>


            <div
              style={
                styles.totalBox
              }
            >

              <p
                style={
                  styles.totalLabel
                }
              >
                TOTAL MEALS
              </p>


              <h2
                style={
                  styles.totalValue
                }
              >
                {totalForDay}
              </h2>

            </div>

          </section>


          {/* SESSION STATS */}

          <section
            style={
              styles.statsGrid
            }
          >

            <StatCard

              title="BREAKFAST"

              icon="☀"

              total={
                breakfast.total
              }

              veg={
                breakfast.veg
              }

              nonVeg={
                breakfast.nonVeg
              }

            />


            <StatCard

              title="LUNCH"

              icon="☕"

              total={
                lunch.total
              }

              veg={
                lunch.veg
              }

              nonVeg={
                lunch.nonVeg
              }

            />


            <StatCard

              title="DINNER"

              icon="☾"

              total={
                dinner.total
              }

              veg={
                dinner.veg
              }

              nonVeg={
                dinner.nonVeg
              }

            />

          </section>


          {/* FILTERS */}

          <section
            style={
              styles.filterCard
            }
          >

            <div
              style={
                styles.searchBox
              }
            >

              <span>
                ⌕
              </span>


              <input

                style={
                  styles.searchInput
                }

                placeholder={
                  "Search by name or roll number..."
                }

                value={
                  search
                }

                onChange={
                  (event) =>

                    setSearch(
                      event.target.value
                    )
                }

              />

            </div>


            <select

              style={
                styles.filterSelect
              }

              value={
                sessionFilter
              }

              onChange={
                (event) =>

                  setSessionFilter(
                    event.target.value
                  )
              }

            >

              <option value="all">
                All Sessions
              </option>

              <option
                value="BREAKFAST"
              >
                Breakfast
              </option>

              <option
                value="LUNCH"
              >
                Lunch
              </option>

              <option
                value="DINNER"
              >
                Dinner
              </option>

            </select>


            <select

              style={
                styles.filterSelect
              }

              value={
                courseFilter
              }

              onChange={
                (event) =>

                  handleCourseChange(
                    event.target.value
                  )
              }

            >

              <option value="all">
                All Courses
              </option>


              {
                courses.map(
                  (course) => (

                    <option

                      key={course}

                      value={course}

                    >
                      {course}
                    </option>

                  )
                )
              }

            </select>


            <select

              style={
                styles.filterSelect
              }

              value={
                branchFilter
              }

              onChange={
                (event) =>

                  handleBranchChange(
                    event.target.value
                  )
              }

            >

              <option value="all">
                All Branches
              </option>


              {
                branches.map(
                  (branch) => (

                    <option

                      key={branch}

                      value={branch}

                    >
                      {branch}
                    </option>

                  )
                )
              }

            </select>


            <select

              style={
                styles.filterSelect
              }

              value={
                yearFilter
              }

              onChange={
                (event) =>

                  setYearFilter(
                    event.target.value
                  )
              }

            >

              <option value="all">
                All Years
              </option>


              {
                years.map(
                  (year) => (

                    <option

                      key={year}

                      value={year}

                    >
                      Year {year}
                    </option>

                  )
                )
              }

            </select>


            <button

              style={
                styles.clearButton
              }

              onClick={
                resetFilters
              }

            >
              Clear
            </button>

          </section>


          {/* ATTENDANCE TABLE */}

          <section
            style={
              styles.tableCard
            }
          >

            <div
              style={
                styles.tableHeader
              }
            >

              <div>

                <h2
                  style={
                    styles.tableTitle
                  }
                >
                  Attendance Records
                </h2>


                <p
                  style={
                    styles.tableSubtitle
                  }
                >
                  {
                    filteredRecords
                      .length
                  }{" "}
                  of{" "}
                  {
                    records.length
                  }{" "}
                  attendance records found
                </p>

              </div>

            </div>


            {
              loading ? (

                <div
                  style={
                    styles.loadingBox
                  }
                >

                  <div
                    style={
                      styles.spinner
                    }
                  />


                  <p>
                    Loading attendance records...
                  </p>

                </div>

              ) : filteredRecords.length ===
                0 ? (

                <div
                  style={
                    styles.emptyState
                  }
                >

                  <div
                    style={
                      styles.emptyIcon
                    }
                  >
                    ✓
                  </div>


                  <h3>
                    No Attendance Found
                  </h3>


                  <p>
                    No attendance records match
                    the selected filters.
                  </p>

                </div>

              ) : (

                <div
                  style={
                    styles.tableWrapper
                  }
                >

                  <table
                    style={
                      styles.table
                    }
                  >

                    <thead>

                      <tr>

                        <th
                          style={
                            styles.th
                          }
                        >
                          STUDENT
                        </th>


                        <th
                          style={
                            styles.th
                          }
                        >
                          ROLL NUMBER
                        </th>


                        <th
                          style={
                            styles.th
                          }
                        >
                          COURSE
                        </th>


                        <th
                          style={
                            styles.th
                          }
                        >
                          BRANCH
                        </th>


                        <th
                          style={
                            styles.th
                          }
                        >
                          YEAR
                        </th>


                        <th
                          style={
                            styles.th
                          }
                        >
                          SESSION
                        </th>


                        <th
                          style={
                            styles.th
                          }
                        >
                          MEAL TYPE
                        </th>


                        <th
                          style={
                            styles.th
                          }
                        >
                          SCAN TIME
                        </th>


                        <th
                          style={
                            styles.th
                          }
                        >
                          BILL STATUS
                        </th>

                      </tr>

                    </thead>


                    <tbody>

                      {
                        filteredRecords.map(
                          (record) => (

                            <tr

                              key={
                                record._id
                              }

                              style={
                                styles.tr
                              }

                            >

                              <td
                                style={
                                  styles.td
                                }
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

                                    {
                                      record.student
                                        ?.name
                                        ?.charAt(0)
                                        ?.toUpperCase() ||
                                      "S"
                                    }

                                  </div>


                                  <strong>

                                    {
                                      record.student
                                        ?.name ||
                                      "Unknown Student"
                                    }

                                  </strong>

                                </div>

                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >

                                {
                                  record.student
                                    ?.rollNo ||
                                  "-"
                                }

                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >

                                {
                                  record.student
                                    ?.course ||
                                  "-"
                                }

                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >

                                {
                                  record.student
                                    ?.branch ||
                                  "-"
                                }

                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >

                                {
                                  record.student
                                    ?.year

                                    ? `Year ${record.student.year}`

                                    : "-"
                                }

                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >

                                <span
                                  style={
                                    styles.sessionBadge
                                  }
                                >

                                  {
                                    formatSession(
                                      record.session
                                    )
                                  }

                                </span>

                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >

                                {
                                  formatMealType(
                                    record.mealType
                                  )
                                }

                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >

                                {
                                  record.scanTime

                                    ? new Date(
                                        record.scanTime
                                      ).toLocaleTimeString(
                                        [],
                                        {
                                          hour:
                                            "2-digit",

                                          minute:
                                            "2-digit",
                                        }
                                      )

                                    : "-"
                                }

                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >

                                <span

                                  style={

                                    record.billEligible

                                      ? styles.billYes

                                      : styles.billNo

                                  }

                                >

                                  {
                                    record.billEligible

                                      ? "Bill Eligible"

                                      : "Not Eligible"
                                  }

                                </span>

                              </td>

                            </tr>

                          )
                        )
                      }

                    </tbody>

                  </table>

                </div>

              )
            }

          </section>


        </div>

      </main>

    </div>

  );

}


function StatCard({

  title,

  icon,

  total,

  veg,

  nonVeg,

}) {

  return (

    <div
      style={
        styles.statCard
      }
    >

      <div
        style={
          styles.statTop
        }
      >

        <div
          style={
            styles.statIcon
          }
        >
          {icon}
        </div>


        <p
          style={
            styles.statLabel
          }
        >
          {title}
        </p>

      </div>


      <h2
        style={
          styles.statValue
        }
      >
        {total}
      </h2>


      <div
        style={
          styles.statDetails
        }
      >

        <span>

          Veg:{" "}

          <strong>
            {veg}
          </strong>

        </span>


        <span>

          Non-Veg:{" "}

          <strong>
            {nonVeg}
          </strong>

        </span>

      </div>

    </div>

  );

}


const styles = {

  page: {

    minHeight:
      "100vh",

    width:
      "100%",

    backgroundColor:
      "#F7F8FD",

    color:
      "#07162D",

  },


  main: {

    marginLeft:
      "245px",

    width:
      "calc(100% - 245px)",

    minHeight:
      "100vh",

    boxSizing:
      "border-box",

  },


  topbar: {

    minHeight:
      "88px",

    backgroundColor:
      "#FFFFFF",

    borderBottom:
      "1px solid #E8E9EE",

    display:
      "flex",

    justifyContent:
      "space-between",

    alignItems:
      "center",

    padding:
      "0 28px",

    boxSizing:
      "border-box",

  },


  breadcrumb: {

    margin:
      0,

    color:
      "#737781",

    fontSize:
      "12px",

  },


  topbarTitle: {

    margin:
      "5px 0 0",

    fontSize:
      "21px",

  },


  content: {

    padding:
      "28px",

    boxSizing:
      "border-box",

  },


  errorBox: {

    backgroundColor:
      "#FDE8E8",

    color:
      "#D64545",

    padding:
      "14px 16px",

    borderRadius:
      "10px",

    marginBottom:
      "20px",

  },


  headerSection: {

    marginBottom:
      "24px",

  },


  sectionLabel: {

    margin:
      0,

    color:
      "#087A57",

    fontSize:
      "11px",

    fontWeight:
      "800",

    letterSpacing:
      "1px",

  },


  pageTitle: {

    margin:
      "8px 0",

    fontSize:
      "28px",

  },


  pageDescription: {

    margin:
      0,

    color:
      "#68707C",

    fontSize:
      "13px",

  },


  dateCard: {

    backgroundColor:
      "#FFFFFF",

    border:
      "1px solid #E8E9EE",

    borderRadius:
      "14px",

    padding:
      "18px 20px",

    marginBottom:
      "20px",

    display:
      "flex",

    justifyContent:
      "space-between",

    alignItems:
      "center",

  },


  dateLabel: {

    display:
      "block",

    marginBottom:
      "7px",

    color:
      "#737781",

    fontSize:
      "10px",

    fontWeight:
      "800",

    letterSpacing:
      "0.6px",

  },


  dateInput: {

    height:
      "42px",

    border:
      "1px solid #DDE1E8",

    borderRadius:
      "8px",

    padding:
      "0 12px",

    backgroundColor:
      "#FFFFFF",

    color:
      "#343943",

    outline:
      "none",

    fontSize:
      "13px",

  },


  totalBox: {

    textAlign:
      "right",

  },


  totalLabel: {

    margin:
      0,

    color:
      "#737781",

    fontSize:
      "10px",

    fontWeight:
      "800",

  },


  totalValue: {

    margin:
      "5px 0 0",

    fontSize:
      "28px",

    color:
      "#087A57",

  },


  statsGrid: {

    display:
      "grid",

    gridTemplateColumns:
      "repeat(3, minmax(0, 1fr))",

    gap:
      "16px",

    marginBottom:
      "20px",

  },


  statCard: {

    backgroundColor:
      "#FFFFFF",

    border:
      "1px solid #E8E9EE",

    borderRadius:
      "14px",

    padding:
      "20px",

  },


  statTop: {

    display:
      "flex",

    alignItems:
      "center",

    gap:
      "10px",

  },


  statIcon: {

    width:
      "42px",

    height:
      "42px",

    borderRadius:
      "10px",

    backgroundColor:
      "#E8F5F0",

    display:
      "flex",

    alignItems:
      "center",

    justifyContent:
      "center",

    fontSize:
      "20px",

  },


  statLabel: {

    margin:
      0,

    color:
      "#737781",

    fontSize:
      "11px",

    fontWeight:
      "800",

  },


  statValue: {

    margin:
      "18px 0 12px",

    fontSize:
      "32px",

  },


  statDetails: {

    display:
      "flex",

    gap:
      "15px",

    color:
      "#68707C",

    fontSize:
      "11px",

  },


  filterCard: {

    backgroundColor:
      "#FFFFFF",

    border:
      "1px solid #E8E9EE",

    padding:
      "16px",

    borderRadius:
      "14px",

    display:
      "flex",

    alignItems:
      "center",

    gap:
      "12px",

    flexWrap:
      "wrap",

    marginBottom:
      "20px",

  },


  searchBox: {

    flex:
      "1 1 250px",

    height:
      "46px",

    minWidth:
      "220px",

    backgroundColor:
      "#F3F5F9",

    borderRadius:
      "10px",

    display:
      "flex",

    alignItems:
      "center",

    gap:
      "10px",

    padding:
      "0 15px",

    color:
      "#68707C",

  },


  searchInput: {

    width:
      "100%",

    border:
      "none",

    outline:
      "none",

    backgroundColor:
      "transparent",

    fontSize:
      "13px",

  },


  filterSelect: {

    height:
      "46px",

    border:
      "1px solid #E1E4EA",

    borderRadius:
      "10px",

    padding:
      "0 14px",

    backgroundColor:
      "#FFFFFF",

    color:
      "#343943",

    outline:
      "none",

    cursor:
      "pointer",

  },


  refreshButton: {

    border:
      "none",

    backgroundColor:
      "#07162D",

    color:
      "#FFFFFF",

    padding:
      "11px 17px",

    borderRadius:
      "9px",

    cursor:
      "pointer",

    fontWeight:
      "700",

  },


  clearButton: {

    height:
      "46px",

    border:
      "none",

    backgroundColor:
      "#EEF1F6",

    color:
      "#343943",

    padding:
      "0 16px",

    borderRadius:
      "10px",

    cursor:
      "pointer",

    fontWeight:
      "700",

  },


  tableCard: {

    backgroundColor:
      "#FFFFFF",

    border:
      "1px solid #E8E9EE",

    borderRadius:
      "16px",

    overflow:
      "hidden",

    marginBottom:
      "28px",

  },


  tableHeader: {

    padding:
      "20px",

    borderBottom:
      "1px solid #EEF0F4",

  },


  tableTitle: {

    margin:
      0,

    fontSize:
      "17px",

  },


  tableSubtitle: {

    margin:
      "6px 0 0",

    color:
      "#737781",

    fontSize:
      "12px",

  },


  tableWrapper: {

    width:
      "100%",

    overflowX:
      "auto",

  },


  table: {

    width:
      "100%",

    minWidth:
      "1250px",

    borderCollapse:
      "collapse",

  },


  th: {

    padding:
      "14px 20px",

    textAlign:
      "left",

    backgroundColor:
      "#F3F5F9",

    color:
      "#737781",

    fontSize:
      "10px",

    letterSpacing:
      "0.5px",

    whiteSpace:
      "nowrap",

  },


  tr: {

    borderBottom:
      "1px solid #EEF0F4",

  },


  td: {

    padding:
      "16px 20px",

    fontSize:
      "12px",

    color:
      "#52627A",

    whiteSpace:
      "nowrap",

  },


  studentCell: {

    display:
      "flex",

    alignItems:
      "center",

    gap:
      "10px",

    color:
      "#07162D",

  },


  avatar: {

    width:
      "35px",

    height:
      "35px",

    borderRadius:
      "50%",

    backgroundColor:
      "#E8F5F0",

    color:
      "#087A57",

    display:
      "flex",

    alignItems:
      "center",

    justifyContent:
      "center",

    fontWeight:
      "800",

    flexShrink:
      0,

  },


  sessionBadge: {

    padding:
      "6px 10px",

    borderRadius:
      "20px",

    backgroundColor:
      "#EEF1F6",

    color:
      "#52627A",

    fontWeight:
      "700",

    fontSize:
      "10px",

  },


  billYes: {

    padding:
      "6px 10px",

    borderRadius:
      "20px",

    backgroundColor:
      "#DDF5EA",

    color:
      "#087A57",

    fontSize:
      "10px",

    fontWeight:
      "700",

  },


  billNo: {

    padding:
      "6px 10px",

    borderRadius:
      "20px",

    backgroundColor:
      "#FDE8E8",

    color:
      "#D64545",

    fontSize:
      "10px",

    fontWeight:
      "700",

  },


  loadingBox: {

    padding:
      "70px",

    display:
      "flex",

    flexDirection:
      "column",

    alignItems:
      "center",

    justifyContent:
      "center",

    color:
      "#68707C",

  },


  spinner: {

    width:
      "35px",

    height:
      "35px",

    border:
      "3px solid #E8F5F0",

    borderTop:
      "3px solid #087A57",

    borderRadius:
      "50%",

  },


  emptyState: {

    padding:
      "70px",

    textAlign:
      "center",

    color:
      "#737781",

  },


  emptyIcon: {

    fontSize:
      "40px",

    marginBottom:
      "10px",

  },

};