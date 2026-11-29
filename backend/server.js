const dns = require("node:dns");

dns.setServers(["1.1.1.1", "8.8.8.8"]);

require("dotenv").config();

const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");

const {
    initQRRotationJob,
    generateCurrentSessionQR
} = require("./jobs/qrRotation.job");

const {
    initSocket
} = require("./socket/socket");

const bcrypt = require("bcrypt");

const PORT =
    process.env.PORT || 5000;


const startServer = async () => {
    try {

        await connectDB();

        const server =
            http.createServer(app);

        initSocket(server);

        await generateCurrentSessionQR();

        initQRRotationJob();


        server.listen(
            PORT,
            "0.0.0.0",
            () => {

                console.log("--------------------------------");

                console.log(
                    "Backend is running"
                );

                console.log(
                    `Port: ${PORT}`
                );

                console.log(
                    `Local API: http://localhost:${PORT}`
                );

                console.log(
                    `Network API: http://10.198.237.153:${PORT}`
                );

                console.log("--------------------------------");

            }
        );

    } catch (error) {

        console.error(
            "Server startup failed"
        );

        console.error(error);

        process.exit(1);

    }
};


startServer();
