const Leave = require("../models/Leave");
const ApiError = require("../utils/ApiError");
const { LEAVE_STATUS } = require("../utils/constants");

const parseLeaveDate = (value, fieldName, endOfDay = false) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        throw new ApiError(400, `${fieldName} must be a valid date`);
    }

    if (endOfDay) {
        date.setHours(23, 59, 59, 999);
    } else {
        date.setHours(0, 0, 0, 0);
    }

    return date;
};

// Student - Apply Leave
const applyLeave = async (studentId, body = {}) => {
    const { fromDate, toDate, reason } = body;

    if (
        !fromDate || !toDate ||
        typeof reason !== "string" || !reason.trim()
    ) {
        throw new ApiError(400, "All fields are required");
    }

    const leaveStartDate = parseLeaveDate(fromDate, "fromDate");
    const leaveEndDate = parseLeaveDate(toDate, "toDate", true);

    if (leaveStartDate > leaveEndDate) {
        throw new ApiError(400, "From date cannot be greater than To date");
    }

    // Check overlapping leave requests
    const existingLeave = await Leave.findOne({
        student: studentId,
        status: {
            $in: [LEAVE_STATUS.PENDING, LEAVE_STATUS.APPROVED]
        },
        $or: [
            {
                fromDate: { $lte: leaveEndDate },
                toDate: { $gte: leaveStartDate }
            }
        ]
    });

    if (existingLeave) {
        throw new ApiError(
            400,
            "A leave request already exists for the selected dates"
        );
    }

    const leave = await Leave.create({
        student: studentId,
        fromDate: leaveStartDate,
        toDate: leaveEndDate,
        reason: reason.trim()
    });

    return {
        success: true,
        message: "Leave applied successfully",
        leave
    };
};

// Student - My Leave History
const getMyLeaves = async (studentId) => {

    const leaves = await Leave.find({
        student: studentId
    })
        .sort({ createdAt: -1 });

    return {
        success: true,
        count: leaves.length,
        leaves
    };
};

// Admin - Get All Leave Requests
const getAllLeaves = async () => {

    const leaves = await Leave.find()
        .populate(
            "student",
            "name rollNo course branch year hostel roomNo"
        )
        .populate({
            path: "approvedBy",
            select: "name"
        })
        .sort({
            createdAt: -1
        });

    return {
        success: true,
        message: "Leave requests fetched successfully",
        leaves
    };

};

const updateLeaveStatus = async (
    leaveId,
    adminId,
    body
) => {

    const { status, remarks } = body;

    const leave = await Leave.findById(leaveId);

    if (!leave) {
        throw new ApiError(404, "Leave request not found");
    }

    if (leave.status !== LEAVE_STATUS.PENDING) {
        throw new ApiError(
            400,
            "Leave request already processed"
        );
    }

    if (
        status !== LEAVE_STATUS.APPROVED &&
        status !== LEAVE_STATUS.REJECTED
    ) {
        throw new ApiError(
            400,
            "Invalid leave status"
        );
    }

    leave.status = status;
    leave.approvedBy = adminId;
    leave.approvedAt = new Date();
    leave.remarks = remarks || "";

    await leave.save();

    return {
        success: true,
        message: `Leave ${status.toLowerCase()} successfully`
    };

};

module.exports = {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus
};
