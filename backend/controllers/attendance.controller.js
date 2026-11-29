const asyncHandler = require("../utils/asyncHandler");
const attendanceService = require("../services/attendance.service");

const scanAttendance = asyncHandler(async (req, res) => {

    const result = await attendanceService.scanAttendance(
        req.user.id,
        req.body
    );

    res.status(201).json(result);

});

const getHistory = asyncHandler(async (req, res) => {

    const result = await attendanceService.getHistory(req.user.id);

    res.status(200).json(result);

});

const getByDate = asyncHandler(async (req, res) => {

    const { date, studentId } = req.query;

    const result = await attendanceService.getByDate(date, studentId);

    res.status(200).json(result);

});

const getHeadcountReport = asyncHandler(async (req, res) => {

    const { date } = req.query;

    if (!date) {
        return res.status(400).json({ success: false, message: "date query param is required" });
    }

    const result = await attendanceService.getHeadcountReport(date);

    res.status(200).json(result);

});

const getMessBillReport = asyncHandler(async (req, res) => {

    const { from, to, format } = req.query;

    if (!from || !to) {
        return res.status(400).json({ success: false, message: "from and to query params are required" });
    }

    if (format === "csv") {
        const csv = await attendanceService.exportMessBillCSV(from, to);

        res.header("Content-Type", "text/csv");
        res.attachment(`mess-bill-${from}-to-${to}.csv`);
        return res.send(csv);
    }

    const result = await attendanceService.getMessBillReport(from, to);

    res.status(200).json(result);

});

const checkAttendance =
    async (req, res, next) => {

        try {

            const result =
                await attendanceService.checkAttendance(

                    req.user.id,

                    req.query.token

                );


            res.status(200).json(
                result
            );

        } catch (error) {

            next(error);

        }

    };

module.exports = {
    scanAttendance,
    getHistory,
    getByDate,
    getHeadcountReport,
    getMessBillReport,
    checkAttendance
};