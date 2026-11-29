const authService = require("../services/auth.service");

const asyncHandler = require("../utils/asyncHandler");

const adminLogin = asyncHandler(async (req, res) => {

    const result = await authService.adminLogin(req.body);

    res.status(200).json(result);

});

const studentLogin = asyncHandler(async (req, res) => {

    const result = await authService.studentLogin(req.body);

    res.status(200).json(result);

});

module.exports = {
    adminLogin,
    studentLogin
};