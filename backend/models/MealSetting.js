const mongoose = require("mongoose");


const dailyRateSchema =
    new mongoose.Schema(
        {
            veg: {
                type: Number,
                default: 100,
                min: 0
            },

            nonVeg: {
                type: Number,
                default: 100,
                min: 0
            },

            normal: {
                type: Number,
                default: 100,
                min: 0
            }
        },
        {
            _id: false
        }
    );


const mealSettingSchema =
    new mongoose.Schema(
        {
            monday: {
                type: dailyRateSchema,
                default: () => ({
                    veg: 100,
                    nonVeg: 100,
                    normal: 100
                })
            },

            tuesday: {
                type: dailyRateSchema,
                default: () => ({
                    veg: 100,
                    nonVeg: 100,
                    normal: 100
                })
            },

            wednesday: {
                type: dailyRateSchema,
                default: () => ({
                    veg: 100,
                    nonVeg: 100,
                    normal: 100
                })
            },

            thursday: {
                type: dailyRateSchema,
                default: () => ({
                    veg: 100,
                    nonVeg: 100,
                    normal: 100
                })
            },

            friday: {
                type: dailyRateSchema,
                default: () => ({
                    veg: 100,
                    nonVeg: 100,
                    normal: 100
                })
            },

            saturday: {
                type: dailyRateSchema,
                default: () => ({
                    veg: 100,
                    nonVeg: 100,
                    normal: 100
                })
            },

            sunday: {
                type: dailyRateSchema,
                default: () => ({
                    veg: 100,
                    nonVeg: 100,
                    normal: 100
                })
            }
        },
        {
            timestamps: true,
            versionKey: false
        }
    );


module.exports =
    mongoose.model(
        "MessSettings",
        mealSettingSchema
    );