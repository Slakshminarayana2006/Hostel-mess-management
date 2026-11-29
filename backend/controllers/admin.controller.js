const asyncHandler = require("../utils/asyncHandler");

const adminService = require("../services/admin.service");

const getDashboard = asyncHandler(async (req, res) => {

    const result = await adminService.getDashboard();

    res.status(200).json(result);

});

const addStudent = asyncHandler(async (req, res) => {

    const result = await adminService.addStudent(req.body);

    res.status(201).json(result);

});

const getStudents = asyncHandler(async (req, res) => {

    const result = await adminService.getStudents(req.query);

    res.status(200).json(result);

});

const getStudentById = asyncHandler(async (req, res) => {

    const result = await adminService.getStudentById(
        req.params.id
    );

    res.status(200).json(result);

});

const updateStudent = asyncHandler(async (req, res) => {

    const result = await adminService.updateStudent(
        req.params.id,
        req.body
    );

    res.status(200).json(result);

});

const deleteStudent = asyncHandler(async (req, res) => {

    const result = await adminService.deleteStudent(
        req.params.id
    );

    res.status(200).json(result);

});

const updateStudentStatus = asyncHandler(async (req, res) => {

    const result = await adminService.updateStudentStatus(
        req.params.id,
        req.body
    );

    res.status(200).json(result);

});

const resetStudentPassword = asyncHandler(async (req, res) => {

    const result = await adminService.resetStudentPassword(
        req.params.id,
        req.body
    );

    res.status(200).json(result);

});

module.exports = {

    getDashboard,

    addStudent,

    getStudents,

    getStudentById,

    updateStudent,

    deleteStudent,

    updateStudentStatus,

    resetStudentPassword

};