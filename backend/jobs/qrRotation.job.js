const cron = require("node-cron");

const qrService = require("../services/qr.service");
const QR = require("../models/QR");
const { MEAL_SESSION } = require("../utils/constants");

// Temporary test mode. Set QR_TEST_FULL_DAY=false or remove the variable to
// restore the normal Breakfast/Lunch/Dinner schedule.
const isFullDayTestMode = process.env.QR_TEST_FULL_DAY === "true";

const SESSION_SCHEDULE = [
    {
        session: MEAL_SESSION.BREAKFAST,
        requireMealSelection: false,
        startHour: 7,
        endHour: 9
    },
    {
        session: MEAL_SESSION.LUNCH,
        requireMealSelection: true,
        startHour: 12,
        endHour: 14
    },
    {
        session: MEAL_SESSION.DINNER,
        requireMealSelection: true,
        startHour: 19,
        endHour: 21
    }
];

const getTodayDate = () => {
    return new Date().toISOString().split("T")[0];
};

const generateSessionQR = async (session, requireMealSelection, startHour, endHour) => {

    const date = getTodayDate();

    const startTime = new Date();
    startTime.setHours(startHour, 0, 0, 0);

    const endTime = new Date();
    endTime.setHours(endHour, 0, 0, 0);

    try {
        const result = await qrService.generateCurrentQR(
            {
                date,
                session,
                requireMealSelection,
                startTime,
                endTime
            },
            null
        );

        console.log(`[QR Cron] ${session} QR generated for ${date}`);
        return result;
    } catch (error) {
        console.error(`[QR Cron] Failed to generate ${session} QR:`, error.message);
        return null;
    }

};

const generateFullDayTestQR = async () => {
    const result = await generateSessionQR(
        MEAL_SESSION.BREAKFAST,
        false,
        0,
        24
    );

    if (result?.qr?.id) {
        await QR.updateMany(
            {
                isActive: true,
                _id: { $ne: result.qr.id }
            },
            { isActive: false }
        );
    }

    return result;
};

const generateCurrentSessionQR = async () => {

    if (isFullDayTestMode) {
        console.log("[QR Test Mode] Generating a full-day test QR");
        return generateFullDayTestQR();
    }

    const now = new Date();
    const currentHour = now.getHours() + (now.getMinutes() / 60);

    const currentSession = SESSION_SCHEDULE.find(({ startHour, endHour }) => {
        return currentHour >= startHour && currentHour <= endHour;
    });

    if (!currentSession) {
        console.log("[QR Cron] No meal session is active at startup");
        return null;
    }

    return generateSessionQR(
        currentSession.session,
        currentSession.requireMealSelection,
        currentSession.startHour,
        currentSession.endHour
    );

};

const initQRRotationJob = () => {

    if (isFullDayTestMode) {
        // Refresh one test QR at midnight. Normal meal rotation is paused.
        cron.schedule("0 0 * * *", () => {
            generateFullDayTestQR();
        });

        console.log("[QR Test Mode] Full-day QR mode enabled");
        return;
    }

    // Breakfast - 07:00 AM
    cron.schedule("0 7 * * *", () => {
        generateSessionQR(MEAL_SESSION.BREAKFAST, false, 7, 9);
    });

    // Lunch - 12:00 PM
    cron.schedule("0 12 * * *", () => {
        generateSessionQR(MEAL_SESSION.LUNCH, true, 12, 14);
    });

    // Dinner - 07:00 PM
    cron.schedule("0 19 * * *", () => {
        generateSessionQR(MEAL_SESSION.DINNER, true, 19, 21);
    });

    console.log("[QR Cron] Rotation job initialized");

};

module.exports = {
    initQRRotationJob,
    generateCurrentSessionQR
};
