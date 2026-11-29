const QR =
    require("../models/QR");

const Attendance =
    require("../models/Attendance");

const MessSettings =
    require("../models/MealSetting");

const Leave =
    require("../models/Leave");

const ApiError =
    require("../utils/ApiError");


const {
    MEAL_TYPE,
    LEAVE_STATUS
} =
    require("../utils/constants");


const normalizeToMidnight =
    (date) => {

        const d =
            new Date(date);


        if (
            Number.isNaN(
                d.getTime()
            )
        ) {

            throw new ApiError(
                400,
                "Invalid date"
            );

        }


        d.setHours(
            0,
            0,
            0,
            0
        );


        return d;

    };


/*
 * Get mess settings.
 *
 * Creates default settings if none exist.
 */
const getMessSettings =
    async () => {

        let settings =
            await MessSettings.findOne();


        if (!settings) {

            settings =
                await MessSettings.create({

                    monday: {
                        veg: 100,
                        nonVeg: 100,
                        normal: 100
                    },

                    tuesday: {
                        veg: 100,
                        nonVeg: 100,
                        normal: 100
                    },

                    wednesday: {
                        veg: 100,
                        nonVeg: 100,
                        normal: 100
                    },

                    thursday: {
                        veg: 100,
                        nonVeg: 100,
                        normal: 100
                    },

                    friday: {
                        veg: 100,
                        nonVeg: 100,
                        normal: 100
                    },

                    saturday: {
                        veg: 100,
                        nonVeg: 100,
                        normal: 100
                    },

                    sunday: {
                        veg: 100,
                        nonVeg: 100,
                        normal: 100
                    }

                });

        }


        return settings;

    };


/*
 * Get rate based on:
 *
 * Day
 * +
 * VEG / NON_VEG / NORMAL
 */
const getDailyRateForDate =
    async (
        date,
        mealType = ""
    ) => {

        const settings =
            await getMessSettings();


        const dayName =
            new Intl.DateTimeFormat(
                "en-US",
                {
                    weekday: "long",
                    timeZone:
                        "Asia/Kolkata"
                }
            )
                .format(
                    new Date(date)
                )
                .toLowerCase();


        const dayRates =
            settings[
                dayName
            ];


        if (
            !dayRates ||
            typeof dayRates !== "object"
        ) {

            throw new ApiError(
                500,
                `Invalid rate configuration for ${dayName}`
            );

        }


        let dailyRate;


        if (
            mealType ===
            MEAL_TYPE.VEG
        ) {

            dailyRate =
                Number(
                    dayRates.veg
                );

        } else if (
            mealType ===
            MEAL_TYPE.NON_VEG
        ) {

            dailyRate =
                Number(
                    dayRates.nonVeg
                );

        } else {

            dailyRate =
                Number(
                    dayRates.normal
                );

        }


        if (

            Number.isNaN(
                dailyRate
            ) ||

            dailyRate < 0

        ) {

            throw new ApiError(
                500,
                `Invalid rate configured for ${dayName}`
            );

        }


        return dailyRate;

    };


const getQRDetails =
    async (
        token
    ) => {

        if (
            !token ||
            typeof token !== "string"
        ) {

            throw new ApiError(
                400,
                "QR token is required"
            );

        }


        token =
            token.trim();


        try {

            const parsedQR =
                JSON.parse(
                    token
                );


            if (
                parsedQR?.token
            ) {

                token =
                    String(
                        parsedQR.token
                    ).trim();

            }

        } catch (error) {

            // Direct QR token

        }


        const qr =
            await QR.findOne({
                token,
                isActive: true
            });


        if (!qr) {

            throw new ApiError(
                404,
                "Invalid or inactive QR code"
            );

        }


        const now =
            new Date();


        if (
            now < qr.startTime ||
            now > qr.endTime
        ) {

            throw new ApiError(
                400,
                "QR code is not valid at this time"
            );

        }


        return {

            success:
                true,

            qr: {

                token:
                    qr.token,

                session:
                    qr.session,

                date:
                    qr.date,

                requireMealSelection:
                    qr.requireMealSelection ===
                    true

            }

        };

    };


const scanMealQR =
    async (
        studentId,
        body = {}
    ) => {

        let {

            token,

            selectedMeal

        } =
            body;


        if (
            !token ||
            typeof token !==
            "string"
        ) {

            throw new ApiError(
                400,
                "QR token is required"
            );

        }


        token =
            token.trim();


        try {

            const parsedQR =
                JSON.parse(
                    token
                );


            if (
                parsedQR?.token
            ) {

                token =
                    String(
                        parsedQR.token
                    ).trim();

            }

        } catch (error) {

            // Direct token QR

        }


        const qr =
            await QR.findOne({

                token,

                isActive:
                    true

            });


        if (!qr) {

            throw new ApiError(
                404,
                "Invalid or inactive QR code"
            );

        }


        const now =
            new Date();


        if (
            now < qr.startTime ||
            now > qr.endTime
        ) {

            throw new ApiError(
                400,
                "QR code is not valid at this time"
            );

        }


        /*
         * Validate meal selection.
         */
        if (
            qr.requireMealSelection ===
            true
        ) {

            if (
                !Object.values(
                    MEAL_TYPE
                ).includes(
                    selectedMeal
                )
            ) {

                throw new ApiError(
                    400,
                    "Meal type must be VEG or NON_VEG"
                );

            }

        } else {

            selectedMeal =
                "";

        }


        const attendanceDate =
            normalizeToMidnight(
                qr.date
            );


        const attendanceDayEnd =
            new Date(
                attendanceDate
            );


        attendanceDayEnd.setHours(
            23,
            59,
            59,
            999
        );


        /*
         * Check approved leave.
         */
        const approvedLeave =
            await Leave.findOne({

                student:
                    studentId,

                status:
                    LEAVE_STATUS.APPROVED,

                fromDate: {
                    $lte:
                        attendanceDayEnd
                },

                toDate: {
                    $gte:
                        attendanceDate
                }

            });


        if (
            approvedLeave
        ) {

            throw new ApiError(
                400,
                "You are on approved leave for this date"
            );

        }


        /*
         * Prevent duplicate
         * attendance for session.
         */
        const existingAttendance =
            await Attendance.findOne({

                student:
                    studentId,

                date:
                    attendanceDate,

                session:
                    qr.session

            });


        if (
            existingAttendance
        ) {

            throw new ApiError(
                400,
                "Meal already registered for this session"
            );

        }


        /*
         * Calculate rate.
         *
         * VEG      -> veg rate
         * NON_VEG  -> nonVeg rate
         * No choice -> normal rate
         */
        const dailyRate =
            await getDailyRateForDate(

                attendanceDate,

                qr.requireMealSelection
                    ? selectedMeal
                    : ""

            );


        let attendance;


        try {

            attendance =
                await Attendance.create({

                    student:
                        studentId,

                    qrSession:
                        qr._id,

                    date:
                        attendanceDate,

                    session:
                        qr.session,

                    mealType:
                        qr.requireMealSelection
                            ? selectedMeal
                            : "",

                    billEligible:
                        true,

                    dailyRate:
                        dailyRate,

                    scanTime:
                        now

                });

        } catch (error) {

            if (
                error.code ===
                11000
            ) {

                throw new ApiError(
                    400,
                    "Meal already registered for this session"
                );

            }


            throw error;

        }


        return {

            success:
                true,

            message:
                "Meal registered successfully",

            attendance: {

                id:
                    attendance._id,

                date:
                    attendance.date,

                session:
                    attendance.session,

                mealType:
                    attendance.mealType,

                dailyRate:
                    attendance.dailyRate,

                scanTime:
                    attendance.scanTime

            }

        };

    };


const getMyMealHistory =
    async (
        studentId
    ) => {

        const attendance =
            await Attendance.find({

                student:
                    studentId

            })
                .sort({

                    scanTime:
                        -1

                })
                .populate(

                    "qrSession",

                    "session date"

                );


        return {

            success:
                true,

            count:
                attendance.length,

            attendance

        };

    };


const getAllMealAttendance =
    async () => {

        const attendance =
            await Attendance.find()

                .populate(
                    "student",
                    "name rollNo course branch year hostel roomNo"
                )

                .populate(
                    "qrSession",
                    "session date"
                )

                .sort({
                    scanTime:
                        -1
                });


        return {

            success:
                true,

            count:
                attendance.length,

            attendance

        };

    };


const getMealAttendanceBySession =
    async (
        query = {}
    ) => {

        const {
            date,
            session
        } =
            query;


        const filter =
            {};


        if (
            date
        ) {

            const selectedDate =
                normalizeToMidnight(
                    date
                );


            const nextDate =
                new Date(
                    selectedDate
                );


            nextDate.setDate(
                nextDate.getDate() + 1
            );


            filter.date = {

                $gte:
                    selectedDate,

                $lt:
                    nextDate

            };

        }


        if (
            session
        ) {

            filter.session =
                session;

        }


        const attendance =
            await Attendance.find(
                filter
            )

                .populate(
                    "student",
                    "name rollNo course branch year hostel roomNo"
                )

                .populate(
                    "qrSession",
                    "session date"
                )

                .sort({

                    scanTime:
                        -1

                });


        return {

            success:
                true,

            count:
                attendance.length,

            attendance

        };

    };


module.exports = {

    getQRDetails,

    scanMealQR,

    getMyMealHistory,

    getAllMealAttendance,

    getMealAttendanceBySession

};