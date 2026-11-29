const asyncHandler = require("../utils/asyncHandler");
const studentService = require("../services/student.service");

const getProfile = asyncHandler(async (req, res) => {

    const result = await studentService.getProfile(req.user.id);

    res.status(200).json(result);

});

const getHistory = asyncHandler(async (req, res) => {

    const result = await studentService.getHistory(req.user.id);

    res.status(200).json(result);

});

module.exports = {
    getProfile,
    getHistory
};