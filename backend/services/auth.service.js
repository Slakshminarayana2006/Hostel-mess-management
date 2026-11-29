const Admin = require("../models/Admin");
const Student = require("../models/Student");

const ApiError = require("../utils/ApiError");
const generateJWT = require("../utils/generateJWT");
const Leave = require("../models/Leave");
const { USER_ROLES, LEAVE_STATUS } = require("../utils/constants");

const adminLogin = async ({ email, password } = {}) => {

    if (
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || !password
    ) {
        throw new ApiError(400, "Email and password are required");
    }

    const admin = await Admin.findOne({ email: email.trim().toLowerCase() });

    if (!admin) {
        throw new ApiError(404, "Admin not found");
    }

    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
        throw new ApiError(401, "Invalid credentials");
    }

    const token = generateJWT({
        id: admin._id,
        role: USER_ROLES.ADMIN
    });

    return {
        success: true,
        message: "Login Successful",
        token,
        admin: {
            id: admin._id,
            name: admin.name,
            email: admin.email
        }
    };
};

const studentLogin = async ({ rollNo, password } = {}) => {

    if (
        typeof rollNo !== "string" || !rollNo.trim() ||
        typeof password !== "string" || !password
    ) {
        throw new ApiError(400, "Roll number and password are required");
    }

    const student = await Student.findOne({
        rollNo: rollNo.trim().toUpperCase()
    });

    if (!student) {
        throw new ApiError(404, "Student not found");
    }

    if (!student.isActive) {
        throw new ApiError(403, "Student account is inactive");
    }

    const isMatch = await student.comparePassword(password);

    if (!isMatch) {
        throw new ApiError(401, "Invalid credentials");
    }

    const token = generateJWT({
        id: student._id,
        role: USER_ROLES.STUDENT
    });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date(todayStart);
    todayEnd.setHours(23, 59, 59, 999);

    const activeLeave = await Leave.findOne({
        student: student._id,
        status: LEAVE_STATUS.APPROVED,
        fromDate: { $lte: todayEnd },
        toDate: { $gte: todayStart }
    }).select("fromDate toDate status");

    return {
        success: true,
        message: "Login Successful",
        token,
        student: {
            id: student._id,
            name: student.name,
            rollNo: student.rollNo,
            course: student.course,
            branch: student.branch,
            year: student.year,
            hostel: student.hostel,
            roomNo: student.roomNo,
            phone: student.phone
        },
        leave: activeLeave
            ? {
                  onLeave: true,
                  fromDate: activeLeave.fromDate,
                  toDate: activeLeave.toDate,
                  status: activeLeave.status
              }
            : {
                  onLeave: false
              }
    };

};

module.exports = {
    adminLogin,
    studentLogin
};
