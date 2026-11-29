const express = require("express");

const router = express.Router();

const studentController = require("../controllers/student.controller");

const authMiddleware = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

const { USER_ROLES } = require("../utils/constants");

router.use(
    authMiddleware,
    authorize(USER_ROLES.STUDENT)
);

router.get(
    "/profile",
    studentController.getProfile
);

router.get(
    "/history",
    studentController.getHistory
);

module.exports = router;