const express = require("express");

const router = express.Router();

const mealController = require(
    "../controllers/meal.controller"
);

const authMiddleware = require(
    "../middleware/auth.middleware"
);

const authorize = require(
    "../middleware/role.middleware"
);

const {
    USER_ROLES
} = require("../utils/constants");


router.get(
    "/qr-details",

    authMiddleware,

    authorize(USER_ROLES.STUDENT),

    mealController.getQRDetails
);


// Student scans QR

router.post(
    "/scan",

    authMiddleware,

    authorize(USER_ROLES.STUDENT),

    mealController.scanMealQR
);


// Student meal history

router.get(
    "/my",

    authMiddleware,

    authorize(USER_ROLES.STUDENT),

    mealController.getMyMealHistory
);


// Admin all meal attendance

router.get(
    "/all",

    authMiddleware,

    authorize(USER_ROLES.ADMIN),

    mealController.getAllMealAttendance
);


// Admin filter attendance

router.get(
    "/history",

    authMiddleware,

    authorize(USER_ROLES.ADMIN),

    mealController.getMealAttendanceBySession
);


module.exports = router;