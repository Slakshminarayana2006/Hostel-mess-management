import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import Sidebar from "../components/Sidebar";
import api from "../services/api";

import * as XLSX from "xlsx";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


const COURSE_OPTIONS = [
  "B.Tech",
  "M.Tech",
  "MCA",
  "B.Pharmacy",
  "M.Pharmacy",
];


const BRANCH_OPTIONS = [
  "CSE",
  "CSE-AI",
  "CSE-DS",
  "IT",
  "ECE",
  "EEE",
  "Mechanical",
  "Civil",
  "VLSI",
  "Power Systems",
  "Structural Engineering",
  "MCA",
  "Pharmacy",
];


const YEAR_OPTIONS = [
  1,
  2,
  3,
  4,
];


const DAY_ORDER = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];


const DAY_LABELS = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};


export default function Report() {

  const currentDate = new Date();


  const [activeTab, setActiveTab] =
    useState("monthly");


  const [month, setMonth] =
    useState(
      currentDate.getMonth() + 1
    );


  const [year, setYear] =
    useState(
      currentDate.getFullYear()
    );


  const [fromDate, setFromDate] =
    useState("");


  const [toDate, setToDate] =
    useState("");


  const [reportData, setReportData] =
    useState([]);


  const [reportSummary, setReportSummary] =
    useState(null);


  const [loading, setLoading] =
    useState(false);


  const [rateLoading, setRateLoading] =
    useState(false);


  const [exportLoading, setExportLoading] =
    useState(false);


  const [error, setError] =
    useState("");


  const [successMessage, setSuccessMessage] =
    useState("");


  const [courseFilter, setCourseFilter] =
    useState("all");


  const [branchFilter, setBranchFilter] =
    useState("all");


  const [yearFilter, setYearFilter] =
    useState("all");


  const [search, setSearch] =
    useState("");


  const [dailyRates, setDailyRates] =
    useState({
      monday: { veg: 100, nonVeg: 100 },
      tuesday: { veg: 100, nonVeg: 100 },
      wednesday: { veg: 100, nonVeg: 100 },
      thursday: { veg: 100, nonVeg: 100 },
      friday: { veg: 100, nonVeg: 100 },
      saturday: { veg: 100, nonVeg: 100 },
      sunday: { veg: 100, nonVeg: 100 },
    });


  /*
    AUTH CONFIG
  */

  const getAuthConfig = () => {

    const token =
      localStorage.getItem("token");

    return {
      headers: {
        Authorization:
          `Bearer ${token}`,
      },
    };
  };


  /*
    NORMALIZE DAILY RATES
  */

  const normalizeDailyRates = (
    data
  ) => {

    const source =
      data?.dailyRates ||
      data?.weekdayRates ||
      data?.rates ||
      data?.data?.dailyRates ||
      data?.data?.weekdayRates ||
      data?.data?.rates ||
      data?.data ||
      data ||
      {};


    const normalized = {};


    DAY_ORDER.forEach((day) => {

      const value =
        source?.[day];


      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
      ) {

        normalized[day] = {
          veg:
            Number(
              value.veg ??
              value.VEG ??
              0
            ),

          nonVeg:
            Number(
              value.nonVeg ??
              value.nonveg ??
              value.NON_VEG ??
              value.non_veg ??
              0
            ),
        };

      } else {

        /*
         * Backward compatibility for old
         * single-rate data.
         */
        const singleRate =
          Number(value ?? 0);


        normalized[day] = {
          veg: singleRate,
          nonVeg: singleRate,
        };

      }

    });


    return normalized;
  };

  /*
    LOAD DAILY RATES
  */

  const loadDailyRates = async () => {

    try {

      setRateLoading(true);


      const response =
        await api.get(
          "/reports/daily-rate",
          getAuthConfig()
        );


      console.log(
        "Daily Rates Response:",
        response.data
      );


      const rates =
        normalizeDailyRates(
          response.data
        );


      const oldSingleRate =
        response.data?.dailyRate ??
        response.data?.data?.dailyRate;


      const hasWeekdayRates =
        Object.values(rates).some(
          (rate) =>
            Number(rate?.veg || 0) !== 0 ||
            Number(rate?.nonVeg || 0) !== 0
        );


      if (hasWeekdayRates) {

        setDailyRates(rates);

      } else if (
        oldSingleRate !== undefined &&
        oldSingleRate !== null
      ) {

        const singleRate =
          Number(oldSingleRate);


        setDailyRates({
          monday: { veg: singleRate, nonVeg: singleRate },
          tuesday: { veg: singleRate, nonVeg: singleRate },
          wednesday: { veg: singleRate, nonVeg: singleRate },
          thursday: { veg: singleRate, nonVeg: singleRate },
          friday: { veg: singleRate, nonVeg: singleRate },
          saturday: { veg: singleRate, nonVeg: singleRate },
          sunday: { veg: singleRate, nonVeg: singleRate },
        });

      }

    } catch (err) {

      console.log(
        "Daily Rates Error:",
        err.response?.data ||
          err.message
      );

    } finally {

      setRateLoading(false);

    }

  };


  /*
    LOAD RATES ON PAGE OPEN
  */

  useEffect(() => {

    loadDailyRates();

  }, []);


  /*
    UPDATE RATE INPUT
  */

  const updateRateValue = (
    day,
    mealType,
    value
  ) => {

    const parsedValue =
      value === ""
        ? ""
        : Math.max(
            0,
            Number(value)
          );


    setDailyRates(
      (previous) => ({
        ...previous,

        [day]: {
          ...previous[day],

          [mealType]:
            parsedValue,
        },
      })
    );

  };

  /*
    SAVE DAILY RATES
  */

  const saveDailyRates = async () => {

    try {

      setRateLoading(true);

      setError("");

      setSuccessMessage("");


      const response =
        await api.put(
          "/reports/daily-rate",
          {
            monday: {
              veg: Number(dailyRates.monday.veg),
              nonVeg: Number(dailyRates.monday.nonVeg),
            },

            tuesday: {
              veg: Number(dailyRates.tuesday.veg),
              nonVeg: Number(dailyRates.tuesday.nonVeg),
            },

            wednesday: {
              veg: Number(dailyRates.wednesday.veg),
              nonVeg: Number(dailyRates.wednesday.nonVeg),
            },

            thursday: {
              veg: Number(dailyRates.thursday.veg),
              nonVeg: Number(dailyRates.thursday.nonVeg),
            },

            friday: {
              veg: Number(dailyRates.friday.veg),
              nonVeg: Number(dailyRates.friday.nonVeg),
            },

            saturday: {
              veg: Number(dailyRates.saturday.veg),
              nonVeg: Number(dailyRates.saturday.nonVeg),
            },

            sunday: {
              veg: Number(dailyRates.sunday.veg),
              nonVeg: Number(dailyRates.sunday.nonVeg),
            },
          },
          getAuthConfig()
        );


      console.log(
        "Daily Rates Updated:",
        response.data
      );


      const normalized =
        normalizeDailyRates(
          response.data
        );


      const hasRates =
        Object.values(
          normalized
        ).some(
          (rate) =>
            Number(rate?.veg || 0) !== 0 ||
            Number(rate?.nonVeg || 0) !== 0
        );


      if (hasRates) {

        setDailyRates(
          normalized
        );

      }


      setSuccessMessage(
        "Weekly mess rates updated successfully"
      );

    } catch (err) {

      console.log(
        "Update Daily Rates Error:",
        err.response?.data ||
          err.message
      );


      setError(
        err.response?.data?.message ||
          "Unable to update daily rates"
      );

    } finally {

      setRateLoading(false);

    }

  };


  /*
    NORMALIZE REPORT DATA
  */

  const normalizeReportData = (
    responseData
  ) => {

    if (!responseData) {
      return [];
    }


    let records = [];


    if (
      Array.isArray(
        responseData
      )
    ) {

      records =
        responseData;

    }

    else if (
      Array.isArray(
        responseData.report
      )
    ) {

      records =
        responseData.report;

    }

    else if (
      Array.isArray(
        responseData.records
      )
    ) {

      records =
        responseData.records;

    }

    else if (
      Array.isArray(
        responseData.students
      )
    ) {

      records =
        responseData.students;

    }

    else if (
      responseData.data &&
      Array.isArray(
        responseData.data.report
      )
    ) {

      records =
        responseData.data.report;

    }


    return records.map(
      (item) => {

        const student =
          item.student ||
          item.studentId ||
          item.studentDetails ||
          {};


        return {

          ...item,


          _id:
            item._id ||
            student._id ||
            item.studentId?._id,


          studentId:
            typeof item.studentId ===
            "string"
              ? item.studentId
              : item.studentId?._id ||
                student._id,


          name:
            item.name ||
            student.name ||
            item.studentName ||
            "-",


          rollNo:
            item.rollNo ||
            student.rollNo ||
            item.rollNumber ||
            "-",


          course:
            item.course ||
            student.course ||
            "-",


          branch:
            item.branch ||
            student.branch ||
            "-",


          year:
            item.year ??
            student.year ??
            null,


          billableDays:
            Number(
              item.billableDays ??
                item.billableDay ??
                item.days ??
                0
            ),


          totalMeals:
            Number(
              item.totalMeals ??
                item.mealCount ??
                item.meals ??
                0
            ),


          totalBill:
            Number(
              item.totalBill ??
                item.billAmount ??
                0
            ),

        };

      }
    );

  };


  /*
    LOAD MONTHLY REPORT
  */

  const loadMonthlyReport =
    async () => {

      try {

        setLoading(true);

        setError("");

        setSuccessMessage("");

        setReportData([]);

        setReportSummary(null);


        const response =
          await api.get(
            "/reports/monthly",
            {
              ...getAuthConfig(),

              params: {
                month,
                year,
              },
            }
          );


        console.log(
          "Monthly Report Response:",
          response.data
        );


        const data =
          normalizeReportData(
            response.data
          );


        console.log(
          "Normalized Report:",
          data
        );


        setReportData(data);


        setReportSummary({

          totalStudents:
            Number(
              response.data
                ?.totalStudents
            ) || data.length,


          totalBillableDays:
            Number(
              response.data
                ?.totalBillableDays
            ) || 0,


          totalBillAmount:
            Number(
              response.data
                ?.totalBillAmount
            ) || 0,

        });

      } catch (err) {

        console.log(
          "Monthly Report Error:",
          err.response?.data ||
            err.message
        );


        setError(
          err.response?.data
            ?.message ||
            "Unable to load monthly report"
        );


        setReportData([]);

        setReportSummary(null);

      } finally {

        setLoading(false);

      }

    };


  /*
    LOAD OVERALL REPORT
  */

  const loadOverallReport =
    async () => {

      if (
        !fromDate ||
        !toDate
      ) {

        setError(
          "Please select both From Date and To Date"
        );

        return;

      }


      if (
        new Date(fromDate) >
        new Date(toDate)
      ) {

        setError(
          "From Date cannot be greater than To Date"
        );

        return;

      }


      try {

        setLoading(true);

        setError("");

        setSuccessMessage("");

        setReportData([]);

        setReportSummary(null);


        const response =
          await api.get(
            "/reports/overall",
            {
              ...getAuthConfig(),

              params: {
                from:
                  fromDate,

                to:
                  toDate,
              },
            }
          );


        console.log(
          "Overall Report Response:",
          response.data
        );


        const data =
          normalizeReportData(
            response.data
          );


        console.log(
          "Normalized Report:",
          data
        );


        setReportData(data);


        setReportSummary({

          totalStudents:
            Number(
              response.data
                ?.totalStudents
            ) || data.length,


          totalBillableDays:
            Number(
              response.data
                ?.totalBillableDays
            ) || 0,


          totalBillAmount:
            Number(
              response.data
                ?.totalBillAmount
            ) || 0,

        });

      } catch (err) {

        console.log(
          "Overall Report Error:",
          err.response?.data ||
            err.message
        );


        setError(
          err.response?.data
            ?.message ||
            "Unable to load overall report"
        );


        setReportData([]);

        setReportSummary(null);

      } finally {

        setLoading(false);

      }

    };


  /*
    FILTER REPORT
  */

  const filteredReport =
    useMemo(() => {

      const searchValue =
        search
          .toLowerCase()
          .trim();


      return reportData.filter(
        (student) => {

          const name =
            String(
              student.name ||
                ""
            )
              .toLowerCase();


          const rollNo =
            String(
              student.rollNo ||
                ""
            )
              .toLowerCase();


          const courseMatch =
            courseFilter === "all" ||
            String(student.course || "").trim().toLowerCase() ===
              String(courseFilter).trim().toLowerCase();


          const branchMatch =
            branchFilter ===
              "all" ||
            student.branch ===
              branchFilter;


          const yearMatch =
            yearFilter ===
              "all" ||
            String(
              student.year
            ) ===
              String(
                yearFilter
              );


          const searchMatch =
            !searchValue ||
            name.includes(
              searchValue
            ) ||
            rollNo.includes(
              searchValue
            );


          return (
            courseMatch &&
            branchMatch &&
            yearMatch &&
            searchMatch
          );

        }
      );

    }, [
      reportData,
      courseFilter,
      branchFilter,
      yearFilter,
      search,
    ]);


  /*
    FILTERED SUMMARY
  */

  const summary =
    useMemo(() => {

      return filteredReport.reduce(
        (
          result,
          student
        ) => {

          result.students += 1;


          result.billableDays +=
            Number(
              student.billableDays ||
                0
            );


          result.totalMeals +=
            Number(
              student.totalMeals ||
                0
            );


          result.totalBill +=
            Number(
              student.totalBill ||
                0
            );


          return result;

        },
        {
          students: 0,
          billableDays: 0,
          totalMeals: 0,
          totalBill: 0,
        }
      );

    }, [
      filteredReport
    ]);


  /*
    COURSE CHANGE
  */

  const handleCourseChange =
    (value) => {

      setCourseFilter(value);

      setBranchFilter(
        "all"
      );

    };


  /*
    CLEAR FILTERS
  */

  const clearFilters = () => {

    setCourseFilter("all");

    setBranchFilter("all");

    setYearFilter("all");

    setSearch("");

  };


  /*
    TAB CHANGE
  */

  const handleTabChange =
    (tab) => {

      setActiveTab(tab);

      setReportData([]);

      setReportSummary(null);

      setError("");

      setSuccessMessage("");

      clearFilters();

    };


  /*
    FORMAT CURRENCY
  */

  const formatCurrency =
    (value) => {

      return `₹${Number(
        value || 0
      ).toLocaleString(
        "en-IN",
        {
          maximumFractionDigits:
            2,
        }
      )}`;

    };


  /*
    REPORT PERIOD
  */

  const getReportPeriod =
    () => {

      if (
        activeTab ===
        "monthly"
      ) {

        const selectedMonth =
          getMonths().find(
            (item) =>
              item.value ===
              month
          );


        return `${selectedMonth?.label || ""
          } ${year}`;

      }


      return `${fromDate} to ${toDate}`;

    };


  /*
    EXPORT EXCEL
  */

  const exportExcel = () => {

    try {

      if (
        filteredReport.length ===
        0
      ) {

        setError(
          "No report data available to export"
        );

        return;

      }


      setExportLoading(true);


      const excelData =
        filteredReport.map(
          (student) => ({
            "Roll Number":
              student.rollNo ||
              "-",

            "Student Name":
              student.name ||
              "-",

            Course:
              student.course ||
              "-",

            Branch:
              student.branch ||
              "-",

            Year:
              student.year
                ? `Year ${student.year}`
                : "-",

            "Billable Days":
              student.billableDays ||
              0,

            "Total Bill":
              Number(
                student.totalBill ||
                  0
              ),
          })
        );


      const summaryData = [

        {
          "Report Period":
            getReportPeriod(),

          "Total Students":
            summary.students,

          "Total Billable Days":
            summary.billableDays,

          "Total Bill":
            summary.totalBill,
        },

      ];


      const workbook =
        XLSX.utils.book_new();


      const worksheet =
        XLSX.utils.json_to_sheet(
          excelData
        );


      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Student Report"
      );


      const summarySheet =
        XLSX.utils.json_to_sheet(
          summaryData
        );


      XLSX.utils.book_append_sheet(
        workbook,
        summarySheet,
        "Summary"
      );


      const fileName =
        activeTab ===
        "monthly"
          ? `Mess_Report_${month}_${year}.xlsx`
          : `Mess_Report_${fromDate}_to_${toDate}.xlsx`;


      XLSX.writeFile(
        workbook,
        fileName
      );


      setSuccessMessage(
        "Excel report exported successfully"
      );

    } catch (err) {

      console.log(
        "Excel Export Error:",
        err
      );


      setError(
        "Unable to export Excel report"
      );

    } finally {

      setExportLoading(false);

    }

  };


  /*
    EXPORT PDF
  */

  const exportPDF = () => {

    try {

      if (
        filteredReport.length ===
        0
      ) {

        setError(
          "No report data available to export"
        );

        return;

      }


      setExportLoading(true);


      const pdf =
        new jsPDF(
          "landscape"
        );


      pdf.setFontSize(18);

      pdf.text(
        "Hostel Mess Billing Report",
        14,
        18
      );


      pdf.setFontSize(11);

      pdf.text(
        `Report Period: ${getReportPeriod()}`,
        14,
        27
      );


      pdf.text(
        `Total Students: ${summary.students}`,
        14,
        34
      );


      pdf.text(
        `Billable Days: ${summary.billableDays}`,
        90,
        34
      );


      pdf.text(
        `Total Bill: ${formatCurrency(
          summary.totalBill
        )}`,
        165,
        34
      );


      const tableData =
        filteredReport.map(
          (student) => [

            student.rollNo ||
              "-",

            student.name ||
              "-",

            student.course ||
              "-",

            student.branch ||
              "-",

            student.year
              ? `Year ${student.year}`
              : "-",

            student.billableDays ||
              0,

            formatCurrency(
              student.totalBill
            ),

          ]
        );


      autoTable(
        pdf,
        {
          startY: 42,

          head: [
            [
              "Roll Number",
              "Student Name",
              "Course",
              "Branch",
              "Year",
              "Billable Days",
              "Total Bill",
            ],
          ],

          body:
            tableData,

          styles: {
            fontSize: 9,
          },

          headStyles: {
            fillColor: [
              8,
              122,
              87,
            ],
          },

        }
      );


      const fileName =
        activeTab ===
        "monthly"
          ? `Mess_Report_${month}_${year}.pdf`
          : `Mess_Report_${fromDate}_to_${toDate}.pdf`;


      pdf.save(
        fileName
      );


      setSuccessMessage(
        "PDF report exported successfully"
      );

    } catch (err) {

      console.log(
        "PDF Export Error:",
        err
      );


      setError(
        "Unable to export PDF report"
      );

    } finally {

      setExportLoading(false);

    }

  };


  return (

    <div style={styles.page}>

      <Sidebar />


      <main style={styles.main}>


        <header style={styles.topbar}>

          <div>

            <p style={styles.breadcrumb}>
              Hostel Operations › Reports
            </p>


            <h1 style={styles.topbarTitle}>
              Reports
            </h1>

          </div>

        </header>


        <div style={styles.content}>


          <section style={styles.headerSection}>

            <p style={styles.sectionLabel}>
              MESS REPORTING
            </p>


            <h2 style={styles.pageTitle}>
              Meal Attendance & Billing Reports
            </h2>


            <p style={styles.pageDescription}>
              View meal attendance, billable days
              and student mess bills.
            </p>

          </section>


          {error && (

            <div style={styles.errorBox}>
              {error}
            </div>

          )}


          {successMessage && (

            <div style={styles.successBox}>
              {successMessage}
            </div>

          )}


          {/* WEEKLY RATES */}

          <section style={styles.rateCard}>


            <div style={styles.rateHeader}>


              <div>

                <p style={styles.sectionLabel}>
                  BILLING SETTINGS
                </p>


                <h2 style={styles.reportTitle}>
                  Weekly Mess Rates
                </h2>


                <p style={styles.rateDescription}>
                  Set separate Veg and Non-Veg rates for each day.
                  Billing uses the meal type selected during attendance.
                </p>

              </div>


              <button
                type="button"
                style={{
                  ...styles.saveRateButton,

                  ...(rateLoading
                    ? styles.disabledButton
                    : {}),
                }}
                onClick={
                  saveDailyRates
                }
                disabled={
                  rateLoading
                }
              >
                {rateLoading
                  ? "Saving..."
                  : "Save Weekly Rates"}
              </button>


            </div>


            <div style={styles.rateGrid}>

              {DAY_ORDER.map(
                (day) => (

                  <div
                    key={day}
                    style={
                      styles.rateInputGroup
                    }
                  >

                    <label
                      style={
                        styles.label
                      }
                    >
                      {DAY_LABELS[
                        day
                      ].toUpperCase()}
                    </label>


                    <div
                      style={
                        styles.mealRateInputs
                      }
                    >

                      <div
                        style={
                          styles.mealRateRow
                        }
                      >

                        <span
                          style={
                            styles.mealRateLabel
                          }
                        >
                          Veg
                        </span>


                        <div
                          style={
                            styles.rateInputWrapper
                          }
                        >

                          <span
                            style={
                              styles.currencySymbol
                            }
                          >
                            ₹
                          </span>


                          <input
                            type="number"
                            min="0"
                            value={
                              dailyRates[day]?.veg ?? ""
                            }
                            onChange={
                              (event) =>
                                updateRateValue(
                                  day,
                                  "veg",
                                  event.target.value
                                )
                            }
                            style={
                              styles.rateInput
                            }
                          />

                        </div>

                      </div>


                      <div
                        style={
                          styles.mealRateRow
                        }
                      >

                        <span
                          style={
                            styles.mealRateLabel
                          }
                        >
                          Non-Veg
                        </span>


                        <div
                          style={
                            styles.rateInputWrapper
                          }
                        >

                          <span
                            style={
                              styles.currencySymbol
                            }
                          >
                            ₹
                          </span>


                          <input
                            type="number"
                            min="0"
                            value={
                              dailyRates[day]?.nonVeg ?? ""
                            }
                            onChange={
                              (event) =>
                                updateRateValue(
                                  day,
                                  "nonVeg",
                                  event.target.value
                                )
                            }
                            style={
                              styles.rateInput
                            }
                          />

                        </div>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          </section>


          {/* TABS */}

          <section
            style={
              styles.tabContainer
            }
          >

            <button
              type="button"
              style={{
                ...styles.tabButton,

                ...(activeTab ===
                "monthly"
                  ? styles.activeTab
                  : {}),
              }}
              onClick={() =>
                handleTabChange(
                  "monthly"
                )
              }
            >
              Monthly Report
            </button>


            <button
              type="button"
              style={{
                ...styles.tabButton,

                ...(activeTab ===
                "overall"
                  ? styles.activeTab
                  : {}),
              }}
              onClick={() =>
                handleTabChange(
                  "overall"
                )
              }
            >
              Overall Report
            </button>

          </section>


          {/* MONTHLY REPORT */}

          {activeTab ===
            "monthly" && (

            <section
              style={
                styles.reportCard
              }
            >

              <div
                style={
                  styles.reportHeader
                }
              >

                <p
                  style={
                    styles.sectionLabel
                  }
                >
                  MONTHLY REPORT
                </p>


                <h2
                  style={
                    styles.reportTitle
                  }
                >
                  Monthly Meal & Billing Summary
                </h2>

              </div>


              <div
                style={
                  styles.controls
                }
              >


                <div
                  style={
                    styles.inputGroup
                  }
                >

                  <label
                    style={
                      styles.label
                    }
                  >
                    MONTH
                  </label>


                  <select
                    style={
                      styles.select
                    }
                    value={
                      month
                    }
                    onChange={
                      (event) =>
                        setMonth(
                          Number(
                            event.target.value
                          )
                        )
                    }
                  >

                    {getMonths().map(
                      (item) => (

                        <option
                          key={
                            item.value
                          }
                          value={
                            item.value
                          }
                        >
                          {
                            item.label
                          }
                        </option>

                      )
                    )}

                  </select>

                </div>


                <div
                  style={
                    styles.inputGroup
                  }
                >

                  <label
                    style={
                      styles.label
                    }
                  >
                    YEAR
                  </label>


                  <select
                    style={
                      styles.select
                    }
                    value={
                      year
                    }
                    onChange={
                      (event) =>
                        setYear(
                          Number(
                            event.target.value
                          )
                        )
                    }
                  >

                    {getYears().map(
                      (item) => (

                        <option
                          key={
                            item
                          }
                          value={
                            item
                          }
                        >
                          {item}
                        </option>

                      )
                    )}

                  </select>

                </div>


                <button
                  type="button"
                  style={{
                    ...styles.generateButton,

                    ...(loading
                      ? styles.disabledButton
                      : {}),
                  }}
                  onClick={
                    loadMonthlyReport
                  }
                  disabled={
                    loading
                  }
                >
                  {loading
                    ? "Loading..."
                    : "Generate Report"}
                </button>


              </div>

            </section>

          )}


          {/* OVERALL REPORT */}

          {activeTab ===
            "overall" && (

            <section
              style={
                styles.reportCard
              }
            >

              <div
                style={
                  styles.reportHeader
                }
              >

                <p
                  style={
                    styles.sectionLabel
                  }
                >
                  OVERALL REPORT
                </p>


                <h2
                  style={
                    styles.reportTitle
                  }
                >
                  Custom Date Range Report
                </h2>

              </div>


              <div
                style={
                  styles.controls
                }
              >


                <div
                  style={
                    styles.inputGroup
                  }
                >

                  <label
                    style={
                      styles.label
                    }
                  >
                    FROM DATE *
                  </label>


                  <input
                    type="date"
                    value={
                      fromDate
                    }
                    onChange={
                      (event) =>
                        setFromDate(
                          event.target.value
                        )
                    }
                    style={
                      styles.select
                    }
                  />

                </div>


                <div
                  style={
                    styles.inputGroup
                  }
                >

                  <label
                    style={
                      styles.label
                    }
                  >
                    TO DATE *
                  </label>


                  <input
                    type="date"
                    value={
                      toDate
                    }
                    onChange={
                      (event) =>
                        setToDate(
                          event.target.value
                        )
                    }
                    style={
                      styles.select
                    }
                  />

                </div>


                <button
                  type="button"
                  style={{
                    ...styles.generateButton,

                    ...(loading
                      ? styles.disabledButton
                      : {}),
                  }}
                  onClick={
                    loadOverallReport
                  }
                  disabled={
                    loading
                  }
                >
                  {loading
                    ? "Loading..."
                    : "Generate Report"}
                </button>


              </div>

            </section>

          )}


          {/* REPORT DATA */}

          {reportData.length >
            0 && (

            <>


              {/* SUMMARY */}

              <section
                style={
                  styles.summaryGrid
                }
              >

                <SummaryCard
                  title="TOTAL STUDENTS"
                  value={
                    summary.students
                  }
                  icon="👨‍🎓"
                />


                <SummaryCard
                  title="BILLABLE DAYS"
                  value={
                    summary.billableDays
                  }
                  icon="📅"
                />


                <SummaryCard
                  title="TOTAL BILL"
                  value={
                    formatCurrency(
                      summary.totalBill
                    )
                  }
                  icon="💰"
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

                  <span
                    style={
                      styles.searchIcon
                    }
                  >
                    🔍
                  </span>


                  <input
                    value={
                      search
                    }
                    onChange={
                      (event) =>
                        setSearch(
                          event.target.value
                        )
                    }
                    placeholder="Search name or roll number..."
                    style={
                      styles.searchInput
                    }
                  />

                </div>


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


                  {COURSE_OPTIONS.map(
                    (course) => (

                      <option
                        key={
                          course
                        }
                        value={
                          course
                        }
                      >
                        {course}
                      </option>

                    )
                  )}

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
                      setBranchFilter(
                        event.target.value
                      )
                  }
                >

                  <option value="all">
                    All Branches
                  </option>


                  {BRANCH_OPTIONS.map(
                    (branch) => (

                      <option
                        key={
                          branch
                        }
                        value={
                          branch
                        }
                      >
                        {branch}
                      </option>

                    )
                  )}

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


                  {YEAR_OPTIONS.map(
                    (item) => (

                      <option
                        key={
                          item
                        }
                        value={
                          item
                        }
                      >
                        Year {item}
                      </option>

                    )
                  )}

                </select>


                <button
                  type="button"
                  style={
                    styles.clearButton
                  }
                  onClick={
                    clearFilters
                  }
                >
                  Clear
                </button>


              </section>


              {/* TABLE */}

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
                      Student Billing Report
                    </h2>


                    <p
                      style={
                        styles.tableSubtitle
                      }
                    >
                      {
                        filteredReport.length
                      }{" "}
                      of{" "}
                      {
                        reportData.length
                      } students displayed
                    </p>

                  </div>


                  <div
                    style={
                      styles.exportActions
                    }
                  >

                    <button
                      type="button"
                      style={{
                        ...styles.excelButton,

                        ...(exportLoading
                          ? styles.disabledButton
                          : {}),
                      }}
                      onClick={
                        exportExcel
                      }
                      disabled={
                        exportLoading
                      }
                    >
                      📗 Export Excel
                    </button>


                    <button
                      type="button"
                      style={{
                        ...styles.pdfButton,

                        ...(exportLoading
                          ? styles.disabledButton
                          : {}),
                      }}
                      onClick={
                        exportPDF
                      }
                      disabled={
                        exportLoading
                      }
                    >
                      📄 Export PDF
                    </button>

                  </div>


                </div>


                {filteredReport.length ===
                0 ? (

                  <div
                    style={
                      styles.emptyState
                    }
                  >

                    <h3>
                      No Students Found
                    </h3>


                    <p>
                      No students match the
                      selected filters.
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
                            ROLL NUMBER
                          </th>


                          <th
                            style={
                              styles.th
                            }
                          >
                            STUDENT NAME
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
                            BILLABLE DAYS
                          </th>


                          <th
                            style={
                              styles.th
                            }
                          >
                            TOTAL BILL
                          </th>

                        </tr>

                      </thead>


                      <tbody>

                        {filteredReport.map(
                          (
                            student,
                            index
                          ) => (

                            <tr
                              key={
                                student._id ||
                                student.studentId ||
                                `${student.rollNo}-${index}`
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
                                {
                                  student.rollNo ||
                                  "-"
                                }
                              </td>


                              <td
                                style={{
                                  ...styles.td,

                                  fontWeight:
                                    "700",

                                  color:
                                    "#07162D",
                                }}
                              >
                                {
                                  student.name ||
                                  "-"
                                }
                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >
                                {
                                  student.course ||
                                  "-"
                                }
                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >
                                {
                                  student.branch ||
                                  "-"
                                }
                              </td>


                              <td
                                style={
                                  styles.td
                                }
                              >
                                {
                                  student.year
                                    ? `Year ${student.year}`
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
                                    styles.billableBadge
                                  }
                                >
                                  {
                                    student.billableDays
                                  }{" "}
                                  Days
                                </span>

                              </td>


                              <td
                                style={{
                                  ...styles.td,

                                  fontWeight:
                                    "800",

                                  color:
                                    "#087A57",
                                }}
                              >
                                {
                                  formatCurrency(
                                    student.totalBill
                                  )
                                }
                              </td>


                            </tr>

                          )
                        )}

                      </tbody>

                    </table>

                  </div>

                )}


              </section>


            </>

          )}


          {/* INITIAL STATE */}

          {!loading &&
            reportData.length ===
              0 &&
            !error && (

              <section
                style={
                  styles.initialState
                }
              >

                <div
                  style={
                    styles.initialIcon
                  }
                >
                  📊
                </div>


                <h3>
                  Generate a Report
                </h3>


                <p>
                  Set weekly mess rates,
                  select the required period
                  and click Generate Report.
                </p>

              </section>

            )}


          {/* LOADING */}

          {loading && (

            <section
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
                Generating report...
              </p>

            </section>

          )}


        </div>

      </main>

    </div>

  );

}


function SummaryCard({
  title,
  value,
  icon,
}) {

  return (

    <div
      style={
        styles.summaryCard
      }
    >

      <div
        style={
          styles.summaryIcon
        }
      >
        {icon}
      </div>


      <div>

        <p
          style={
            styles.summaryLabel
          }
        >
          {title}
        </p>


        <h2
          style={
            styles.summaryValue
          }
        >
          {value}
        </h2>

      </div>

    </div>

  );

}


function getMonths() {

  return [

    {
      value: 1,
      label: "January",
    },

    {
      value: 2,
      label: "February",
    },

    {
      value: 3,
      label: "March",
    },

    {
      value: 4,
      label: "April",
    },

    {
      value: 5,
      label: "May",
    },

    {
      value: 6,
      label: "June",
    },

    {
      value: 7,
      label: "July",
    },

    {
      value: 8,
      label: "August",
    },

    {
      value: 9,
      label: "September",
    },

    {
      value: 10,
      label: "October",
    },

    {
      value: 11,
      label: "November",
    },

    {
      value: 12,
      label: "December",
    },

  ];

}


function getYears() {

  const currentYear =
    new Date()
      .getFullYear();


  const years = [];


  for (
    let item =
      currentYear - 5;

    item <=
    currentYear + 1;

    item += 1
  ) {

    years.push(
      item
    );

  }


  return years;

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
    width:
      "calc(100% - 245px)",
    minHeight: "100vh",
    boxSizing: "border-box",
  },


  topbar: {
    minHeight: "88px",
    backgroundColor: "#FFFFFF",
    borderBottom:
      "1px solid #E8E9EE",
    display: "flex",
    alignItems: "center",
    padding: "0 28px",
  },


  breadcrumb: {
    margin: 0,
    color: "#737781",
    fontSize: "12px",
  },


  topbarTitle: {
    margin: "5px 0 0",
    fontSize: "22px",
  },


  content: {
    padding: "28px",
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


  errorBox: {
    backgroundColor: "#FDE8E8",
    color: "#D64545",
    padding: "14px 16px",
    borderRadius: "10px",
    marginBottom: "20px",
  },


  successBox: {
    backgroundColor: "#E8F5F0",
    color: "#087A57",
    padding: "14px 16px",
    borderRadius: "10px",
    marginBottom: "20px",
    fontWeight: "700",
  },


  rateCard: {
    backgroundColor: "#FFFFFF",
    border:
      "1px solid #E8E9EE",
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "20px",
  },


  rateHeader: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems:
      "flex-start",
    gap: "20px",
    marginBottom: "22px",
    flexWrap: "wrap",
  },


  rateDescription: {
    margin: "8px 0 0",
    color: "#68707C",
    fontSize: "13px",
  },


  rateGrid: {
    display: "grid",

    /*
     * Show three days in each row so the
     * Veg and Non-Veg inputs have enough
     * horizontal space and do not appear
     * cramped next to each other.
     */
    gridTemplateColumns:
      "repeat(3, minmax(0, 1fr))",
    gap: "18px",
    alignItems: "start",
  },


  rateInputGroup: {
    minWidth: 0,
    display: "flex",
    flexDirection:
      "column",
    gap: "9px",
    padding: "16px",
    border: "1px solid #E8E9EE",
    borderRadius: "12px",
    backgroundColor: "#F9FAFC",
  },


  mealRateInputs: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },


  mealRateRow: {
    display: "grid",
    gridTemplateColumns: "64px minmax(0, 1fr)",
    gap: "8px",
    alignItems: "center",
  },


  mealRateLabel: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#68707C",
  },


  rateInputWrapper: {
    height: "44px",
    border:
      "1px solid #DDE1E8",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    overflow: "hidden",
    backgroundColor:
      "#FFFFFF",
  },


  currencySymbol: {
    padding: "0 12px",
    color: "#68707C",
    fontWeight: "700",
    borderRight:
      "1px solid #E8E9EE",
  },


  rateInput: {
    width: "100%",
    height: "100%",
    border: "none",
    outline: "none",
    padding: "0 10px",
    fontSize: "14px",
    boxSizing: "border-box",
  },


  saveRateButton: {
    height: "44px",
    border: "none",
    borderRadius: "9px",
    padding: "0 22px",
    backgroundColor:
      "#087A57",
    color: "#FFFFFF",
    cursor: "pointer",
    fontWeight: "700",
  },


  tabContainer: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
  },


  tabButton: {
    border:
      "1px solid #E1E4EA",
    backgroundColor:
      "#FFFFFF",
    color: "#68707C",
    padding: "11px 20px",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "700",
  },


  activeTab: {
    backgroundColor:
      "#087A57",
    color: "#FFFFFF",
    borderColor:
      "#087A57",
  },


  reportCard: {
    backgroundColor:
      "#FFFFFF",
    border:
      "1px solid #E8E9EE",
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "20px",
  },


  reportHeader: {
    marginBottom: "20px",
  },


  reportTitle: {
    margin: "8px 0 0",
    fontSize: "21px",
  },


  controls: {
    display: "flex",
    alignItems: "flex-end",
    gap: "15px",
    flexWrap: "wrap",
  },


  inputGroup: {
    display: "flex",
    flexDirection:
      "column",
    gap: "7px",
  },


  label: {
    color: "#737781",
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing:
      "0.5px",
  },


  select: {
    height: "44px",
    minWidth: "190px",
    border:
      "1px solid #DDE1E8",
    borderRadius: "9px",
    padding: "0 12px",
    backgroundColor:
      "#FFFFFF",
    outline: "none",
    fontSize: "13px",
    boxSizing:
      "border-box",
  },


  generateButton: {
    height: "44px",
    border: "none",
    borderRadius: "9px",
    padding: "0 22px",
    backgroundColor:
      "#087A57",
    color: "#FFFFFF",
    cursor: "pointer",
    fontWeight: "700",
  },


  disabledButton: {
    opacity: 0.7,
    cursor:
      "not-allowed",
  },


  summaryGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(3, minmax(0, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },


  summaryCard: {
    backgroundColor:
      "#FFFFFF",
    border:
      "1px solid #E8E9EE",
    borderRadius: "14px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },


  summaryIcon: {
    width: "50px",
    height: "50px",
    borderRadius: "12px",
    backgroundColor:
      "#E8F5F0",
    display: "flex",
    alignItems: "center",
    justifyContent:
      "center",
    fontSize: "22px",
    flexShrink: 0,
  },


  summaryLabel: {
    margin: 0,
    color: "#737781",
    fontSize: "10px",
    fontWeight: "800",
  },


  summaryValue: {
    margin: "7px 0 0",
    fontSize: "28px",
  },


  filterCard: {
    backgroundColor:
      "#FFFFFF",
    border:
      "1px solid #E8E9EE",
    borderRadius: "14px",
    padding: "16px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "20px",
  },


  searchBox: {
    flex:
      "1 1 260px",
    minWidth: "230px",
    height: "46px",
    backgroundColor:
      "#F3F5F9",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "0 14px",
    boxSizing:
      "border-box",
  },


  searchIcon: {
    fontSize: "13px",
  },


  searchInput: {
    width: "100%",
    border: "none",
    outline: "none",
    backgroundColor:
      "transparent",
    fontSize: "13px",
  },


  filterSelect: {
    height: "46px",
    minWidth: "135px",
    border:
      "1px solid #E1E4EA",
    borderRadius: "10px",
    padding: "0 14px",
    backgroundColor:
      "#FFFFFF",
    cursor: "pointer",
    outline: "none",
    fontSize: "13px",
  },


  clearButton: {
    height: "46px",
    border: "none",
    borderRadius: "10px",
    padding: "0 18px",
    backgroundColor:
      "#EEF1F6",
    color: "#343943",
    cursor: "pointer",
    fontWeight: "700",
  },


  tableCard: {
    backgroundColor:
      "#FFFFFF",
    border:
      "1px solid #E8E9EE",
    borderRadius: "16px",
    overflow: "hidden",
  },


  tableHeader: {
    padding: "20px",
    borderBottom:
      "1px solid #EEF0F4",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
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


  exportActions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },


  excelButton: {
    height: "42px",
    border: "none",
    borderRadius: "9px",
    padding: "0 16px",
    backgroundColor:
      "#217346",
    color: "#FFFFFF",
    cursor: "pointer",
    fontWeight: "700",
  },


  pdfButton: {
    height: "42px",
    border: "none",
    borderRadius: "9px",
    padding: "0 16px",
    backgroundColor:
      "#D64545",
    color: "#FFFFFF",
    cursor: "pointer",
    fontWeight: "700",
  },


  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },


  table: {
    width: "100%",
    minWidth: "1000px",
    borderCollapse:
      "collapse",
  },


  th: {
    padding: "14px 20px",
    backgroundColor:
      "#F3F5F9",
    color: "#737781",
    textAlign: "left",
    fontSize: "10px",
    letterSpacing:
      "0.5px",
    whiteSpace: "nowrap",
  },


  tr: {
    borderBottom:
      "1px solid #EEF0F4",
  },


  td: {
    padding: "16px 20px",
    color: "#52627A",
    fontSize: "12px",
    whiteSpace: "nowrap",
  },


  billableBadge: {
    padding: "6px 11px",
    borderRadius: "20px",
    backgroundColor:
      "#E8F5F0",
    color: "#087A57",
    fontWeight: "800",
    fontSize: "11px",
  },


  initialState: {
    backgroundColor:
      "#FFFFFF",
    border:
      "1px solid #E8E9EE",
    borderRadius: "16px",
    padding: "70px 20px",
    textAlign: "center",
    color: "#737781",
  },


  initialIcon: {
    fontSize: "45px",
    marginBottom: "12px",
  },


  emptyState: {
    padding: "60px",
    textAlign: "center",
    color: "#737781",
  },


  loadingBox: {
    backgroundColor:
      "#FFFFFF",
    border:
      "1px solid #E8E9EE",
    borderRadius: "16px",
    padding: "60px",
    display: "flex",
    flexDirection:
      "column",
    alignItems: "center",
    gap: "15px",
    color: "#68707C",
  },


  spinner: {
    width: "35px",
    height: "35px",
    border:
      "3px solid #E8F5F0",
    borderTop:
      "3px solid #087A57",
    borderRadius: "50%",
  },

};