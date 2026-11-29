const reportService =
    require("../services/report.service");


const getMonthlyBillReport =
    async (
        req,
        res,
        next
    ) => {

        try {

            const {

                month,

                year

            } =
                req.query;


            const result =
                await reportService
                    .getMonthlyBillReport(

                        month,

                        year

                    );


            res.status(200)
                .json({

                    success:
                        true,

                    ...result

                });

        } catch (error) {

            next(
                error
            );

        }

    };


const getOverallBillReport =
    async (
        req,
        res,
        next
    ) => {

        try {

            const {

                from,

                to

            } =
                req.query;


            const result =
                await reportService
                    .getOverallBillReport(

                        from,

                        to

                    );


            res.status(200)
                .json({

                    success:
                        true,

                    ...result

                });

        } catch (error) {

            next(
                error
            );

        }

    };


const getDailyRate =
    async (
        req,
        res,
        next
    ) => {

        try {

            const settings =
                await reportService
                    .getDailyRate();


            res.status(200)
                .json({

                    success:
                        true,

                    rates: {

                        monday:
                            settings.monday,

                        tuesday:
                            settings.tuesday,

                        wednesday:
                            settings.wednesday,

                        thursday:
                            settings.thursday,

                        friday:
                            settings.friday,

                        saturday:
                            settings.saturday,

                        sunday:
                            settings.sunday

                    }

                });

        } catch (error) {

            next(
                error
            );

        }

    };


const updateDailyRate =
    async (
        req,
        res,
        next
    ) => {

        try {

            const settings =
                await reportService
                    .updateDailyRate(
                        req.body
                    );


            res.status(200)
                .json({

                    success:
                        true,

                    message:
                        "Weekly mess rates updated successfully",

                    rates: {

                        monday:
                            settings.monday,

                        tuesday:
                            settings.tuesday,

                        wednesday:
                            settings.wednesday,

                        thursday:
                            settings.thursday,

                        friday:
                            settings.friday,

                        saturday:
                            settings.saturday,

                        sunday:
                            settings.sunday

                    }

                });

        } catch (error) {

            next(
                error
            );

        }

    };


module.exports = {

    getMonthlyBillReport,

    getOverallBillReport,

    getDailyRate,

    updateDailyRate

};