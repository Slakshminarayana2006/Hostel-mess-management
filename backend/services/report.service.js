const Attendance =
    require("../models/Attendance");

const MessSettings =
    require("../models/MealSetting");

const ApiError =
    require("../utils/ApiError");


const isValidDate =
    (date) => {

        return (

            date !== null &&

            date !== undefined &&

            date !== "" &&

            !Number.isNaN(

                new Date(
                    date
                ).getTime()

            )

        );

    };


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


const buildBillReport =
    async (
        startDate,
        endDate,
        endInclusive = false
    ) => {

        const dateCondition =
            endInclusive

                ? {
                    $gte:
                        startDate,

                    $lte:
                        endDate
                }

                : {
                    $gte:
                        startDate,

                    $lt:
                        endDate
                };


        const report =
            await Attendance.aggregate([

                {
                    $match: {

                        date:
                            dateCondition,

                        billEligible:
                            true

                    }
                },


                /*
                 * One bill per student per day.
                 *
                 * If multiple sessions exist,
                 * use the highest stored rate.
                 */
                {
                    $group: {

                        _id: {

                            student:
                                "$student",

                            date: {

                                $dateToString: {

                                    format:
                                        "%Y-%m-%d",

                                    date:
                                        "$date",

                                    timezone:
                                        "Asia/Kolkata"

                                }

                            }

                        },


                        dailyRate: {

                            $max:
                                "$dailyRate"

                        }

                    }
                },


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


        const totalBillAmount =
            report.reduce(

                (
                    sum,
                    student
                ) =>

                    sum +

                    Number(
                        student.totalBill ||
                        0
                    ),

                0

            );


        const totalBillableDays =
            report.reduce(

                (
                    sum,
                    student
                ) =>

                    sum +

                    Number(
                        student.billableDays ||
                        0
                    ),

                0

            );


        return {

            totalStudents:
                report.length,

            totalBillableDays,

            totalBillAmount,

            report

        };

    };


const getMonthlyBillReport =
    async (
        month,
        year
    ) => {

        const parsedMonth =
            Number(month);


        const parsedYear =
            Number(year);


        if (

            !Number.isInteger(
                parsedMonth
            ) ||

            parsedMonth < 1 ||

            parsedMonth > 12

        ) {

            throw new ApiError(
                400,
                "Month must be between 1 and 12"
            );

        }


        if (

            !Number.isInteger(
                parsedYear
            ) ||

            parsedYear < 2000

        ) {

            throw new ApiError(
                400,
                "Invalid year"
            );

        }


        const startDate =
            new Date(

                parsedYear,

                parsedMonth - 1,

                1

            );


        const endDate =
            new Date(

                parsedYear,

                parsedMonth,

                1

            );


        const result =
            await buildBillReport(

                startDate,

                endDate,

                false

            );


        return {

            month:
                parsedMonth,

            year:
                parsedYear,

            ...result

        };

    };


const getOverallBillReport =
    async (
        from,
        to
    ) => {

        if (

            !isValidDate(
                from
            ) ||

            !isValidDate(
                to
            )

        ) {

            throw new ApiError(
                400,
                "from and to dates are required"
            );

        }


        const startDate =
            new Date(
                from
            );


        startDate.setHours(
            0,
            0,
            0,
            0
        );


        const endDate =
            new Date(
                to
            );


        endDate.setHours(
            23,
            59,
            59,
            999
        );


        if (
            startDate >
            endDate
        ) {

            throw new ApiError(
                400,
                "From date cannot be greater than To date"
            );

        }


        const result =
            await buildBillReport(

                startDate,

                endDate,

                true

            );


        return {

            from:
                startDate,

            to:
                endDate,

            ...result

        };

    };


const updateDailyRate =
    async (
        rates
    ) => {

        if (

            !rates ||

            typeof rates !==
            "object"

        ) {

            throw new ApiError(
                400,
                "Rates are required"
            );

        }


        const days = [

            "monday",

            "tuesday",

            "wednesday",

            "thursday",

            "friday",

            "saturday",

            "sunday"

        ];


        const updateData =
            {};


        for (
            const day of days
        ) {

            const dayRates =
                rates[
                    day
                ];


            if (

                !dayRates ||

                typeof dayRates !==
                "object"

            ) {

                throw new ApiError(
                    400,
                    `${day} rates are required`
                );

            }


            const veg =
                Number(
                    dayRates.veg
                );


            const nonVeg =
                Number(
                    dayRates.nonVeg
                );


            const normal =
                Number(
                    dayRates.normal
                );


            if (
                Number.isNaN(veg) ||
                veg < 0
            ) {

                throw new ApiError(
                    400,
                    `${day} Veg rate must be valid`
                );

            }


            if (
                Number.isNaN(nonVeg) ||
                nonVeg < 0
            ) {

                throw new ApiError(
                    400,
                    `${day} Non-Veg rate must be valid`
                );

            }


            if (
                Number.isNaN(normal) ||
                normal < 0
            ) {

                throw new ApiError(
                    400,
                    `${day} normal rate must be valid`
                );

            }


            updateData[
                day
            ] = {

                veg,

                nonVeg,

                normal

            };

        }


        const settings =
            await MessSettings.findOneAndUpdate(

                {},

                {
                    $set:
                        updateData
                },

                {
                    returnDocument:
                        "after",

                    upsert:
                        true,

                    runValidators:
                        true,

                    setDefaultsOnInsert:
                        true
                }

            );


        return settings;

    };


const getDailyRate =
    async () => {

        const settings =
            await getMessSettings();


        return settings;

    };


module.exports = {

    getMonthlyBillReport,

    getOverallBillReport,

    updateDailyRate,

    getDailyRate

};