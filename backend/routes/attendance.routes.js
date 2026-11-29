const express = require("express");
const router = express.Router();

const attendanceController = require("../controllers/attendance.controller");
const authMiddleware = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

const { USER_ROLES } = require("../utils/constants");

router.post(
    "/scan",
    authMiddleware,
    authorize(USER_ROLES.STUDENT),
    attendanceController.scanAttendance
);

router.get(
    "/history",
    authMiddleware,
    authorize(USER_ROLES.STUDENT),
    attendanceController.getHistory
);

router.get(
    "/date",
    authMiddleware,
    authorize(USER_ROLES.ADMIN),
    attendanceController.getByDate
);

router.get(
    "/report/headcount",
    authMiddleware,
    authorize(USER_ROLES.ADMIN),
    attendanceController.getHeadcountReport
);

router.get(
    "/report/mess-bill",
    authMiddleware,
    authorize(USER_ROLES.ADMIN),
    attendanceController.getMessBillReport
);

router.get(

    "/check",

    authMiddleware,

    authorize(USER_ROLES.STUDENT),

    attendanceController.checkAttendance

);

module.exports = router;
