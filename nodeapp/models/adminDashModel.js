const mongoose = require("mongoose");

const faqSchema = new mongoose.Schema(
    {
        question: {
            type: String,
            required: [true, "Question is required"],
            trim: true,
        },
        answer: {
            type: String,
            required: [true, "Answer is required"],
            trim: true,
        },
        category: {
            type: String,
            trim: true,
            default: "General",
        },
        embedding: {
            type: [Number],
            default: [],
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("FAQ", faqSchema);
