const QR = require("../models/QR");
const Attendance = require("../models/Attendance");
const Leave = require("../models/Leave");
const MessSettings = require("../models/MealSetting");

const ApiError = require("../utils/ApiError");

const {
    LEAVE_STATUS,
    MEAL_TYPE,
    MEAL_SESSION
} = require("../utils/constants");

const { Parser } = require("json2csv");

const Student = require("../models/Student");


const normalizeToMidnight = (date) => {
    const d = new Date(date);

    if (Number.isNaN(d.getTime())) {
        throw new ApiError(
            400,
            "Invalid date"
        );
    }

    d.setHours(0, 0, 0, 0);

    return d;
};


/*
 * Get current mess settings.
 *
 * If settings do not exist,
 * create default settings.
 */
const getMessSettings = async () => {
    let settings =
        await MessSettings.findOne();

    if (!settings) {
        settings =
            await MessSettings.create({
                monday: 100,
                tuesday: 100,
                wednesday: 100,
                thursday: 100,
                friday: 100,
                saturday: 100,
                sunday: 100
            });
    }

    return settings;
};


/*
 * Get the configured rate
 * for a specific attendance date.
 *
 * JavaScript:
 *
 * 0 = Sunday
 * 1 = Monday
 * 2 = Tuesday
 * 3 = Wednesday
 * 4 = Thursday
 * 5 = Friday
 * 6 = Saturday
 */
const getRateForDate = async (
    date,
    mealType = ""
) => {

    const settings =
        await getMessSettings();


    const day =
        new Date(
            date
        ).getDay();


    const dayRates = {

        0:
            settings.sunday,

        1:
            settings.monday,

        2:
            settings.tuesday,

        3:
            settings.wednesday,

        4:
            settings.thursday,

        5:
            settings.friday,

        6:
            settings.saturday

    };


    const selectedDayRate =
        dayRates[
            day
        ];


    if (

        !selectedDayRate ||

        typeof selectedDayRate !==
        "object"

    ) {

        throw new ApiError(
            500,
            "Invalid mess rate configuration"
        );

    }


    let rate;


    if (
        mealType ===
        MEAL_TYPE.VEG
    ) {

        rate =
            Number(
                selectedDayRate.veg
            );

    } else if (
        mealType ===
        MEAL_TYPE.NON_VEG
    ) {

        rate =
            Number(
                selectedDayRate.nonVeg
            );

    } else {

        rate =
            Number(
                selectedDayRate.normal
            );

    }


    if (

        Number.isNaN(
            rate
        ) ||

        rate < 0

    ) {

        throw new ApiError(
            500,
            "Invalid meal rate configured"
        );

    }


    return rate;

};


const scanAttendance = async (studentId, body = {}) => {

    const { token, mealType } = body;

    if (typeof token !== "string" || !token.trim()) {
        throw new ApiError(
            400,
            "QR token is required"
        );
    }

    const student = await Student
        .findById(studentId)
        .select("isActive");

    if (!student || !student.isActive) {
        throw new ApiError(
            403,
            "Student account is inactive"
        );
    }

    const qr = await QR.findOne({
        token: token.trim(),
        isActive: true
    });

    if (!qr) {
        throw new ApiError(
            400,
            "Invalid or expired QR"
        );
    }

    const now = new Date();

    if (
        now < qr.startTime ||
        now > qr.endTime
    ) {
        throw new ApiError(
            400,
            "This session is not currently active"
        );
    }

    const attendanceDate =
        normalizeToMidnight(qr.date);

    const attendanceDayEnd =
        new Date(attendanceDate);

    attendanceDayEnd.setHours(
        23,
        59,
        59,
        999
    );

    const onLeave = await Leave.findOne({
        student: studentId,

        status: LEAVE_STATUS.APPROVED,

        fromDate: {
            $lte: attendanceDayEnd
        },

        toDate: {
            $gte: attendanceDate
        }
    });

    if (onLeave) {
        throw new ApiError(
            400,
            "You are on approved leave for this date"
        );
    }

    const alreadyScanned =
        await Attendance.findOne({
            student: studentId,
            date: attendanceDate,
            session: qr.session
        });

    if (alreadyScanned) {
        throw new ApiError(
            400,
            "Attendance already marked for this session"
        );
    }

    if (qr.requireMealSelection) {

        if (
            !Object.values(MEAL_TYPE)
                .includes(mealType)
        ) {
            throw new ApiError(
                400,
                "Meal type must be Veg or Non-Veg"
            );
        }

    } else if (
        mealType !== undefined &&
        mealType !== ""
    ) {
        throw new ApiError(
            400,
            "Meal type is not required for this session"
        );
    }


    /*
     * Get the rate NOW.
     *
     * This value will be permanently saved
     * with this attendance.
     *
     * Future rate changes will not affect it.
     */

    const dailyRate =
    await getRateForDate(

        attendanceDate,

        qr.requireMealSelection
            ? mealType
            : ""

    );


    let attendance;

    try {

        attendance =
            await Attendance.create({

                student: studentId,

                qrSession: qr._id,

                date: attendanceDate,

                session: qr.session,

                mealType:
                    qr.requireMealSelection
                        ? mealType
                        : "",

                billEligible: true,

                dailyRate,

                scanTime: now
            });

    } catch (error) {

        if (error.code === 11000) {

            throw new ApiError(
                400,
                "Attendance already marked for this session"
            );

        }

        throw error;
    }


    return {

        success: true,

        message:
            "Attendance marked successfully",

        attendance: {

            id: attendance._id,

            date:
                attendance.date,

            session:
                attendance.session,

            mealType:
                attendance.mealType,

            billEligible:
                attendance.billEligible,

            dailyRate:
                attendance.dailyRate
        }
    };
};



const checkAttendance = async (
    studentId,
    token
) => {

    if (
        typeof token !== "string" ||
        !token.trim()
    ) {

        throw new ApiError(
            400,
            "QR token is required"
        );

    }


    const qr =
        await QR.findOne({

            token:
                token.trim(),

            isActive:
                true

        });


    if (!qr) {

        throw new ApiError(
            400,
            "Invalid or expired QR"
        );

    }


    const attendanceDate =
        normalizeToMidnight(
            qr.date
        );


    const attendance =
        await Attendance.findOne({

            student:
                studentId,

            date:
                attendanceDate,

            session:
                qr.session

        });


    return {

        success:
            true,

        alreadyMarked:
            !!attendance,

        attendance:
            attendance
                ? {

                    id:
                        attendance._id,

                    date:
                        attendance.date,

                    session:
                        attendance.session,

                    mealType:
                        attendance.mealType,

                    scanTime:
                        attendance.scanTime,

                    dailyRate:
                        attendance.dailyRate

                }
                : null

    };

};


const getHistory = async (
    studentId
) => {

    const records =
        await Attendance.find({
            student: studentId
        })
            .sort({
                date: -1,
                scanTime: -1
            });


    return {
        success: true,

        count:
            records.length,

        history:
            records
    };

};


const getByDate = async (
    date,
    studentId
) => {

    const startOfDay =
        normalizeToMidnight(
            date
        );


    const endOfDay =
        new Date(
            startOfDay
        );


    endOfDay.setHours(
        23,
        59,
        59,
        999
    );


    const query = {
        date: {
            $gte:
                startOfDay,

            $lte:
                endOfDay
        }
    };


    if (studentId) {
        query.student =
            studentId;
    }


    const records =
        await Attendance.find(
            query
        )
            .populate(
                "student",
                "name rollNo course branch year hostel roomNo"
            )
            .populate(
                "qrSession",
                "session date"
            );


    return {
        success: true,

        count:
            records.length,

        records
    };

};


const getHeadcountReport = async (
    date
) => {

    const day =
        normalizeToMidnight(
            date
        );


    const rows =
        await Attendance.aggregate([

            {
                $match: {
                    date: day
                }
            },

            {
                $group: {

                    _id: {
                        session:
                            "$session",

                        mealType:
                            "$mealType"
                    },

                    count:
                        {
                            $sum: 1
                        }
                }
            }

        ]);


    const sessionMap = {};


    for (
        const row of rows
    ) {

        const {
            session,
            mealType
        } = row._id;


        if (
            !sessionMap[
                session
            ]
        ) {

            sessionMap[
                session
            ] = {

                session,

                total:
                    0,

                veg:
                    0,

                nonVeg:
                    0,

                unspecified:
                    0
            };

        }


        sessionMap[
            session
        ].total += row.count;


        if (
            mealType ===
            MEAL_TYPE.VEG
        ) {

            sessionMap[
                session
            ].veg += row.count;

        } else if (
            mealType ===
            MEAL_TYPE.NON_VEG
        ) {

            sessionMap[
                session
            ].nonVeg +=
                row.count;

        } else {

            sessionMap[
                session
            ].unspecified +=
                row.count;

        }

    }


    const sessions =
        Object.values(
            sessionMap
        );


    const totalForDay =
        sessions.reduce(
            (sum, session) =>
                sum +
                session.total,
            0
        );


    return {
        success: true,

        date:
            day,

        sessions,

        totalForDay
    };

};


const getMessBillReport = async (
    fromDate,
    toDate
) => {

    const from =
        normalizeToMidnight(
            fromDate
        );


    const to =
        normalizeToMidnight(
            toDate
        );


    if (from > to) {
        throw new ApiError(
            400,
            "From date cannot be greater than To date"
        );
    }


    const report =
        await Attendance.aggregate([

            {
                $match: {

                    date: {
                        $gte:
                            from,

                        $lte:
                            to
                    },

                    billEligible:
                        true
                }
            },


            /*
             * Sort by scan time.
             *
             * If a student has breakfast,
             * lunch and dinner on the same
             * date, we use the first
             * attendance record for the
             * day's stored rate.
             */
            {
                $sort: {
                    scanTime: 1
                }
            },


            /*
             * One billable record
             * per student per date.
             */
            {
                $group: {

                    _id: {

                        student:
                            "$student",

                        date:
                            "$date"
                    },


                    dailyRate: {
                        $first:
                            "$dailyRate"
                    }
                }
            },


            /*
             * Group student-wise.
             */
            {
                $group: {

                    _id:
                        "$_id.student",


                    billableDays: {
                        $sum:
                            1
                    },


                    totalBill: {
                        $sum:
                            "$dailyRate"
                    }
                }
            },


            {
                $lookup: {

                    from:
                        "students",

                    localField:
                        "_id",

                    foreignField:
                        "_id",

                    as:
                        "student"
                }
            },


            {
                $unwind:
                    "$student"
            },


            {
                $project: {

                    _id:
                        0,

                    studentId:
                        "$student._id",

                    name:
                        "$student.name",

                    rollNo:
                        "$student.rollNo",

                    course:
                        "$student.course",

                    branch:
                        "$student.branch",

                    year:
                        "$student.year",

                    billableDays:
                        1,

                    totalBill:
                        1
                }
            },


            {
                $sort: {
                    rollNo:
                        1
                }
            }

        ]);


    return {
        success: true,

        from,

        to,

        count:
            report.length,

        report
    };

};


const exportMessBillCSV = async (
    fromDate,
    toDate
) => {

    const {
        report
    } =
        await getMessBillReport(
            fromDate,
            toDate
        );


    const parser =
        new Parser({

            fields: [

                "rollNo",

                "name",

                "course",

                "branch",

                "year",

                "billableDays",

                "totalBill"
            ]
        });


    return parser.parse(
        report
    );

};


module.exports = {

    checkAttendance,

    scanAttendance,

    getHistory,

    getByDate,

    getHeadcountReport,

    getMessBillReport,

    exportMessBillCSV

};