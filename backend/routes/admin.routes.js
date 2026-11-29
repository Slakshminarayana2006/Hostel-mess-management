const express = require("express");

const router = express.Router();

const adminController = require("../controllers/admin.controller");

const authMiddleware = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

const { USER_ROLES } = require("../utils/constants");

router.use(
    authMiddleware,
    authorize(USER_ROLES.ADMIN)
);

router.get(
    "/dashboard",
    adminController.getDashboard
);

router.post(
    "/student",
    adminController.addStudent
);

router.get(
    "/students",
    adminController.getStudents
);

router.get(
    "/student/:id",
    adminController.getStudentById
);

router.put(
    "/student/:id",
    adminController.updateStudent
);

router.delete(
    "/student/:id",
    adminController.deleteStudent
);

router.put(
    "/student/:id/status",
    adminController.updateStudentStatus
);

router.put(
    "/student/:id/reset-password",
    adminController.resetStudentPassword
);

module.exports = router;