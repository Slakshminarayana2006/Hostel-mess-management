const mongoose = require("mongoose");
const {
    MEAL_SESSION,
    MEAL_TYPE
} = require("../utils/constants");

const attendanceSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },
        qrSession: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "QR",
            required: true
        },
        date: {
            type: Date,
            required: true
        },
        session: {
            type: String,
            enum: Object.values(MEAL_SESSION),
            required: true
        },
        mealType: {
            type: String,
            enum: [...Object.values(MEAL_TYPE), ""],
            default: ""
        },
        billEligible: {
            type: Boolean,
            default: true
        },
        scanTime: {
            type: Date,
            default: Date.now
        },
        dailyRate: {
                type: Number,
                required: true,
                min: 0
            }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

attendanceSchema.index(
    {
        student: 1,
        date: 1,
        session: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model("Attendance", attendanceSchema);