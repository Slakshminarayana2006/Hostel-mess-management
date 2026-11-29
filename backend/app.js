const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");

const app = express();

// Security
app.use(helmet());

// CORS
app.use(cors());

// Compression
app.use(compression());

// Logger
app.use(morgan("dev"));

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get("/", (req, res) => {

    res.status(200).json({

        success: true,
        message: "🚀 Hostel Mess Management API is Running",
        version: "1.0.0"

    });

});

// Routes
app.use("/api/auth", require("./routes/auth.routes"));

app.use("/api/admin", require("./routes/admin.routes"));

app.use("/api/student", require("./routes/student.routes"));

app.use("/api/leave", require("./routes/leave.routes"));

app.use("/api/attendance", require("./routes/attendance.routes"));

app.use("/api/qr", require("./routes/qr.routes"));
app.use(
    "/api/meal",
    require(
    "./routes/meal.routes"
)
);

app.use(
    "/api/reports",
    require("./routes/report.routes")
);

// 404 Handler
app.use((req, res) => {

    res.status(404).json({

        success: false,
        message: "Route Not Found"

    });

});

// Global Error Handler
app.use((err, req, res, next) => {

    console.error(err);

    res.status(err.statusCode || 500).json({

        success: false,

        message: err.message || "Internal Server Error"

    });

});

module.exports = app;