let io = null;

const initSocket = (server) => {

    const { Server } = require("socket.io");

    io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on("connection", (socket) => {

        console.log("Socket Connected :", socket.id);

        socket.on("disconnect", () => {
            console.log("Socket Disconnected :", socket.id);
        });

    });

};

const getIO = () => {

    if (!io) {
        throw new Error("Socket.IO not initialized");
    }

    return io;

};

module.exports = {
    initSocket,
    getIO
};