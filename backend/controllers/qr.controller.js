const asyncHandler = require("../utils/asyncHandler");

const qrService = require("../services/qr.service");

const generateCurrentQR = asyncHandler(async (req, res) => {

    const result = await qrService.generateCurrentQR(
        req.body,
        req.user.id
    );

    res.status(201).json(result);

});

const getCurrentQR = asyncHandler(async (req, res) => {

    const result = await qrService.getCurrentQR();

    res.status(200).json(result);

});


module.exports = {
    generateCurrentQR,
    getCurrentQR
};