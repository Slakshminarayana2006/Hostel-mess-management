const express = require("express");

const router = express.Router();

const reportController =
    require("../controllers/report.controllers");

const authMiddleware =
    require("../middleware/auth.middleware");

const authorize =
    require("../middleware/role.middleware");

const {
    USER_ROLES
} = require("../utils/constants");


router.get(
    "/monthly",

    authMiddleware,

    authorize(USER_ROLES.ADMIN),

    reportController.getMonthlyBillReport
);


router.get(
    "/overall",

    authMiddleware,

    authorize(USER_ROLES.ADMIN),

    reportController.getOverallBillReport
);


/*
 * Gets all weekday rates.
 */

router.get(
    "/daily-rate",

    authMiddleware,

    authorize(USER_ROLES.ADMIN),

    reportController.getDailyRate
);


/*
 * Updates all weekday rates.
 */

router.put(
    "/daily-rate",

    authMiddleware,

    authorize(USER_ROLES.ADMIN),

    reportController.updateDailyRate
);


module.exports = router;