const mongoose = require("mongoose");
const { MEAL_SESSION } = require("../utils/constants");

const qrSchema = new mongoose.Schema(
    {
        date: {
            type: Date,
            required: true
        },
        session: {
            type: String,
            enum: Object.values(MEAL_SESSION),
            required: true
        },
        token: {
            type: String,
            required: true,
            unique: true
        },
        requireMealSelection: {
            type: Boolean,
            default: false
        },
        startTime: {
            type: Date,
            required: true
        },
        endTime: {
            type: Date,
            required: true
        },
        isActive: {
            type: Boolean,
            default: true
        },
        generatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin"
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

qrSchema.index(
    {
        date: 1,
        session: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model("QR", qrSchema);