const express = require("express");

const router = express.Router();

const leaveController = require("../controllers/leave.controller");

const authMiddleware = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

const { USER_ROLES } = require("../utils/constants");


// Student Routes

router.post(
    "/apply",
    authMiddleware,
    authorize(USER_ROLES.STUDENT),
    leaveController.applyLeave
);

router.get(
    "/my",
    authMiddleware,
    authorize(USER_ROLES.STUDENT),
    leaveController.getMyLeaves
);


// Admin Routes

router.get(
    "/all",
    authMiddleware,
    authorize(USER_ROLES.ADMIN),
    leaveController.getAllLeaves
);

router.put(
    "/:id/status",
    authMiddleware,
    authorize(USER_ROLES.ADMIN),
    leaveController.updateLeaveStatus
);

module.exports = router;