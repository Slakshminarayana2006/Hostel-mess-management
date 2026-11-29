const Student = require("../models/Student");
const Attendance = require("../models/Attendance");

const ApiError = require("../utils/ApiError");

const getProfile = async (studentId) => {

    const student = await Student.findById(studentId)
        .select("-password");

    if (!student) {
        throw new ApiError(404, "Student not found");
    }

    return {
        success: true,
        message: "Profile fetched successfully",
        student
    };

};

const getHistory = async (studentId) => {

    const history = await Attendance.find({
        student: studentId
    })
        .select("-student -qrSession -createdAt -updatedAt")
        .sort({ date: -1, scanTime: -1 });

    return {
        success: true,
        message: "Attendance history fetched successfully",
        history
    };

};

module.exports = {
    getProfile,
    getHistory
};