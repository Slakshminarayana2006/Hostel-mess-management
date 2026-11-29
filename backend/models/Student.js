const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        rollNo: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        // COURSE
        course: {
            type: String,
            required: true,
            enum: [
                "B.TECH",
                "M.TECH",
                "MCA",
                "B.PHARMACY",
                "M.PHARMACY"
            ]
        },

        // BRANCH
        branch: {
            type: String,
            required: true,
            enum: [
                "CSE",
                "CSE-AI",
                "CSE-DS",
                "IT",
                "ECE",
                "EEE",
                "Mechanical",
                "Civil",
                "VLSI",
                "Power Systems",
                "Structural Engineering",
                "MCA",
                "Pharmacy"
            ]
        },

        // YEAR
        year: {
            type: Number,
            required: true,
            enum: [1, 2, 3, 4]
        },

        hostel: {
            type: String,
            default: "",
            trim: true
        },

        roomNo: {
            type: String,
            default: "",
            trim: true
        },

        phone: {
            type: String,
            default: "",
            trim: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

studentSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, 10);
});

studentSchema.methods.comparePassword = async function (password) {
    return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model("Student", studentSchema);