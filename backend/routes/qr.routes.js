const express = require("express");

const router = express.Router();

const qrController = require("../controllers/qr.controller");

const authMiddleware = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

const { USER_ROLES } = require("../utils/constants");

router.post(
    "/generate",
    authMiddleware,
    authorize(USER_ROLES.ADMIN),
    qrController.generateCurrentQR
);

router.get(
    "/current",
    authMiddleware,
    authorize(USER_ROLES.ADMIN,USER_ROLES.STUDENT),
    qrController.getCurrentQR
);

module.exports = router;