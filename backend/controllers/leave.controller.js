const asyncHandler = require("../utils/asyncHandler");
const leaveService = require("../services/leave.service");

// Student - Apply Leave
const applyLeave = asyncHandler(async (req, res) => {

    const result = await leaveService.applyLeave(
        req.user.id,
        req.body
    );

    res.status(201).json(result);

});

// Student - My Leaves
const getMyLeaves = asyncHandler(async (req, res) => {

    const result = await leaveService.getMyLeaves(
        req.user.id
    );

    res.status(200).json(result);

});

// Admin - Get All Leave Requests
const getAllLeaves = asyncHandler(async (req, res) => {

    const result = await leaveService.getAllLeaves();

    res.status(200).json(result);

});

const updateLeaveStatus = asyncHandler(async (req, res) => {

    const result = await leaveService.updateLeaveStatus(
        req.params.id,
        req.user.id,
        req.body
    );

    res.status(200).json(result);

});

module.exports = {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    updateLeaveStatus
};
