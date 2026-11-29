const express = require("express");

const router = express.Router();

const { USER_ROLES } = require("../utils/constants");
const authController = require("../controllers/auth.controller");
const authorize = require("../middleware/role.middleware");

router.post("/admin/login", authController.adminLogin);

router.post("/student/login", authController.studentLogin);



module.exports = router;