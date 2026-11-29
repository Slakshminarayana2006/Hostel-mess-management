const generateMealPass = ({
    studentName,
    rollNo,
    date,
    time,
    session,
    mealType,
}) => {
    return {
        studentName,
        rollNo,
        date,
        time,
        session,
        mealType,
        status: "VALID",
    };
};

module.exports = generateMealPass;