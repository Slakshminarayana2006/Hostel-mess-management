const asyncHandler = require(
    "../utils/asyncHandler"
);

const mealService = require(
    "../services/meals.service"
);


const getQRDetails = asyncHandler(
    async (req, res) => {

        const result =
            await mealService.getQRDetails(
                req.query.token
            );

        res.status(200).json(
            result
        );

    }
);


const scanMealQR = asyncHandler(
    async (req, res) => {

        const result =
            await mealService.scanMealQR(
                req.user.id,
                req.body
            );

        res.status(201).json(
            result
        );

    }
);


const getMyMealHistory =
    asyncHandler(
        async (req, res) => {

            const result =
                await mealService.getMyMealHistory(
                    req.user.id
                );

            res.status(200).json(
                result
            );

        }
    );


const getAllMealAttendance =
    asyncHandler(
        async (req, res) => {

            const result =
                await mealService.getAllMealAttendance();

            res.status(200).json(
                result
            );

        }
    );


const getMealAttendanceBySession =
    asyncHandler(
        async (req, res) => {

            const result =
                await mealService.getMealAttendanceBySession(
                    req.query
                );

            res.status(200).json(
                result
            );

        }
    );


module.exports = {

    getQRDetails,

    scanMealQR,

    getMyMealHistory,

    getAllMealAttendance,

    getMealAttendanceBySession

};