const crypto = require("crypto");

const QR =
    require("../models/QR");

const ApiError =
    require("../utils/ApiError");

const generateQR =
    require("../utils/generateQR");

const {
    getIO
} = require("../socket/socket");

const {
    MEAL_SESSION
} = require("../utils/constants");


const isValidDate = (
    date
) => {

    return (
        date !== null &&
        date !== undefined &&
        date !== "" &&
        !Number.isNaN(
            new Date(
                date
            ).getTime()
        )
    );

};


const getCurrentQR = async () => {

    const now =
        new Date();


    await QR.updateMany(

        {

            isActive:
                true,

            endTime: {
                $lt:
                    now
            }

        },

        {

            $set: {
                isActive:
                    false
            }

        }

    );


    const qr =
        await QR.findOne({

            isActive:
                true,

            startTime: {
                $lte:
                    now
            },

            endTime: {
                $gte:
                    now
            }

        })
            .sort({
                startTime:
                    -1
            });


    if (!qr) {

        throw new ApiError(
            404,
            "No QR available"
        );

    }


    const qrImage =
        await generateQR({

            token:
                qr.token

        });


    return {

        success:
            true,


        qr: {

            id:
                qr._id,

            session:
                qr.session,

            date:
                qr.date,

            startTime:
                qr.startTime,

            endTime:
                qr.endTime,

            requireMealSelection:
                qr.requireMealSelection,

            qrImage
        }

    };

};


const generateCurrentQR = async (
    body = {},
    adminId
) => {

    const {

        date,

        session,

        requireMealSelection,

        startTime,

        endTime

    } = body;


    if (

        !isValidDate(
            date
        ) ||

        !isValidDate(
            startTime
        ) ||

        !isValidDate(
            endTime
        )

    ) {

        throw new ApiError(

            400,

            "date, startTime and endTime must be valid dates"

        );

    }


    if (

        !Object.values(
            MEAL_SESSION
        ).includes(
            session
        )

    ) {

        throw new ApiError(
            400,
            "Invalid meal session"
        );

    }


    if (

        typeof requireMealSelection !==
        "boolean"

    ) {

        throw new ApiError(

            400,

            "requireMealSelection must be true or false"

        );

    }


    const qrDate =
        new Date(
            date
        );


    qrDate.setHours(
        0,
        0,
        0,
        0
    );


    const sessionStartTime =
        new Date(
            startTime
        );


    const sessionEndTime =
        new Date(
            endTime
        );


    if (
        sessionStartTime >=
        sessionEndTime
    ) {

        throw new ApiError(

            400,

            "startTime must be earlier than endTime"

        );

    }


    const token =
        crypto
            .randomBytes(32)
            .toString("hex");


    await QR.updateMany(

        {

            date:
                qrDate,

            session,

            isActive:
                true

        },

        {

            $set: {
                isActive:
                    false
            }

        }

    );


    const qr =
        await QR.findOneAndUpdate(

            {

                date:
                    qrDate,

                session

            },

            {

                $set: {

                    token,

                    requireMealSelection,

                    startTime:
                        sessionStartTime,

                    endTime:
                        sessionEndTime,

                    generatedBy:
                        adminId,

                    isActive:
                        true

                }

            },

            {

                new:
                    true,

                upsert:
                    true,

                runValidators:
                    true,

                setDefaultsOnInsert:
                    true

            }

        );


    const qrImage =
        await generateQR({

            token:
                qr.token

        });


    getIO().emit(
        "sessionChanged",
        {

            id:
                qr._id,

            session:
                qr.session,

            date:
                qr.date,

            startTime:
                qr.startTime,

            endTime:
                qr.endTime,

            requireMealSelection:
                qr.requireMealSelection,

            qrImage

        }
    );


    return {

        success:
            true,

        message:
            "QR generated successfully",


        qr: {

            id:
                qr._id,

            session:
                qr.session,

            date:
                qr.date,

            startTime:
                qr.startTime,

            endTime:
                qr.endTime,

            requireMealSelection:
                qr.requireMealSelection,

            qrImage

        }

    };

};


module.exports = {

    generateCurrentQR,

    getCurrentQR

};