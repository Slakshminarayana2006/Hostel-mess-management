const Attendance = require("../models/Attendance");

const Student = require("../models/Student");

const Leave = require("../models/Leave");

const ApiError = require("../utils/ApiError");

const {
    LEAVE_STATUS,
    MEAL_SESSION
} = require("../utils/constants");


const normalizeDate = (date) => {

    const d = new Date(date);

    d.setHours(0, 0, 0, 0);

    return d;
};


const toPublicStudent = (student) => {

    const { password, ...publicStudent } = student.toObject();

    return publicStudent;
};


const getDashboard = async () => {

    const today = normalizeDate(new Date());

    const [

        breakfast,

        lunch,

        dinner,

        pendingLeaves,

        totalStudents,

        activeStudents

    ] = await Promise.all([

        Attendance.countDocuments({
            date: today,
            session: MEAL_SESSION.BREAKFAST
        }),

        Attendance.countDocuments({
            date: today,
            session: MEAL_SESSION.LUNCH
        }),

        Attendance.countDocuments({
            date: today,
            session: MEAL_SESSION.DINNER
        }),

        Leave.countDocuments({
            status: LEAVE_STATUS.PENDING
        }),

        Student.countDocuments(),

        Student.countDocuments({
            isActive: true
        })

    ]);


    return {

        success: true,

        dashboard: {

            date: today,

            attendance: {

                breakfast,

                lunch,

                dinner

            },

            students: {

                total: totalStudents,

                active: activeStudents

            },

            pendingLeaves

        }

    };

};


const addStudent = async (body) => {

    const {

        name,

        rollNo,

        password,

        course,

        branch,

        year,

        hostel,

        roomNo,

        phone

    } = body;


    if (

        typeof name !== "string" ||
        !name.trim() ||

        typeof rollNo !== "string" ||
        !rollNo.trim() ||

        typeof password !== "string" ||
        !password ||

        typeof course !== "string" ||
        !course.trim() ||

        typeof branch !== "string" ||
        !branch.trim() ||

        !year

    ) {

        throw new ApiError(
            400,
            "Name, Roll Number, Password, Course, Branch and Year are required"
        );

    }


    const normalizedRollNo = rollNo
        .trim()
        .toUpperCase();


    const studentExists = await Student.findOne({

        rollNo: normalizedRollNo

    });


    if (studentExists) {

        throw new ApiError(
            409,
            "Student already exists"
        );

    }


    const student = await Student.create({

        name: name.trim(),

        rollNo: normalizedRollNo,

        password,

        course,

        branch,

        year: Number(year),

        hostel,

        roomNo,

        phone

    });


    return {

        success: true,

        message: "Student added successfully",

        student: toPublicStudent(student)

    };

};


const getStudents = async (query) => {

    let {

        page = 1,

        limit = 10,

        search = "",

        isActive,

        course,

        branch,

        year

    } = query;


    page = parseInt(page, 10);

    limit = parseInt(limit, 10);


    if (isNaN(page) || page < 1) {

        page = 1;

    }


    if (isNaN(limit) || limit < 1) {

        limit = 10;

    }


    limit = Math.min(limit, 100);


    search = search.trim();


    const filter = {};


    /*
        SEARCH BY NAME OR ROLL NUMBER
    */

    if (search) {

        const escapedSearch = search.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );


        filter.$or = [

            {

                rollNo: {

                    $regex: `^${escapedSearch}`,

                    $options: "i"

                }

            },

            {

                name: {

                    $regex: escapedSearch,

                    $options: "i"

                }

            }

        ];

    }


    /*
        FILTER BY ACTIVE STATUS
    */

    if (isActive !== undefined) {

        if (
            !["true", "false"]
                .includes(isActive)
        ) {

            throw new ApiError(
                400,
                "isActive must be true or false"
            );

        }


        filter.isActive =
            isActive === "true";

    }


    /*
        FILTER BY COURSE

        Example:
        ?course=B.Tech
    */

    if (course) {

        filter.course = course;

    }


    /*
        FILTER BY BRANCH

        Example:
        ?branch=CSE
    */

    if (branch) {

        filter.branch = branch;

    }


    /*
        FILTER BY YEAR

        Example:
        ?year=4
    */

    if (year !== undefined) {

        const parsedYear =
            parseInt(year, 10);


        if (
            isNaN(parsedYear)
        ) {

            throw new ApiError(
                400,
                "Year must be a valid number"
            );

        }


        filter.year = parsedYear;

    }


    const skip =
        (page - 1) * limit;


    const [

        students,

        totalRecords

    ] = await Promise.all([

        Student.find(filter)

            .select(
                "name rollNo course branch year hostel roomNo phone isActive"
            )

            .sort({
                rollNo: 1
            })

            .skip(skip)

            .limit(limit)

            .lean(),


        Student.countDocuments(filter)

    ]);


    const totalPages =
        Math.ceil(
            totalRecords / limit
        );


    return {

        success: true,


        pagination: {

            currentPage: page,

            pageSize: limit,

            totalRecords,

            totalPages,

            hasNextPage:
                page < totalPages,

            hasPreviousPage:
                page > 1

        },


        students

    };

};


const getStudentById = async (studentId) => {

    const student =
        await Student.findById(studentId)

            .select("-password");


    if (!student) {

        throw new ApiError(
            404,
            "Student not found"
        );

    }


    return {

        success: true,

        student

    };

};


const updateStudent = async (
    studentId,
    body
) => {

    const student =
        await Student.findById(studentId);


    if (!student) {

        throw new ApiError(
            404,
            "Student not found"
        );

    }


    student.name =
        body.name ??
        student.name;


    student.course =
        body.course ??
        student.course;


    student.branch =
        body.branch ??
        student.branch;


    student.year =
        body.year !== undefined
            ? Number(body.year)
            : student.year;


    student.hostel =
        body.hostel ??
        student.hostel;


    student.roomNo =
        body.roomNo ??
        student.roomNo;


    student.phone =
        body.phone ??
        student.phone;


    await student.save();


    return {

        success: true,

        message:
            "Student updated successfully",

        student:
            toPublicStudent(student)

    };

};


const deleteStudent = async (
    studentId
) => {

    const student =
        await Student.findById(studentId);


    if (!student) {

        throw new ApiError(
            404,
            "Student not found"
        );

    }


    student.isActive = false;


    await student.save();


    return {

        success: true,

        message:
            "Student deactivated successfully"

    };

};


const updateStudentStatus = async (
    studentId,
    body
) => {

    const {

        isActive

    } = body;


    if (
        typeof isActive !== "boolean"
    ) {

        throw new ApiError(
            400,
            "isActive must be true or false"
        );

    }


    const student =
        await Student.findById(studentId);


    if (!student) {

        throw new ApiError(
            404,
            "Student not found"
        );

    }


    student.isActive =
        isActive;


    await student.save();


    return {

        success: true,

        message:

            `Student ${
                isActive
                    ? "activated"
                    : "deactivated"
            } successfully`,


        student: {

            id:
                student._id,

            name:
                student.name,

            rollNo:
                student.rollNo,

            course:
                student.course,

            branch:
                student.branch,

            year:
                student.year,

            isActive:
                student.isActive

        }

    };

};


const resetStudentPassword = async (
    studentId,
    body
) => {

    const {

        password

    } = body;


    if (
        typeof password !== "string" ||
        !password
    ) {

        throw new ApiError(
            400,
            "Password is required"
        );

    }


    const student =
        await Student.findById(studentId);


    if (!student) {

        throw new ApiError(
            404,
            "Student not found"
        );

    }


    student.password =
        password;


    await student.save();


    return {

        success: true,

        message:
            "Password reset successfully"

    };

};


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