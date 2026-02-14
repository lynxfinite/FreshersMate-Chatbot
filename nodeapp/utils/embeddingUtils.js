const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

console.log("Gemini API Key Status:", process.env.GEMINI_API_KEY ? "Present" : "Missing");

// Generate embedding for a text using Gemini API
const generateEmbedding = async (text) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
        const result = await model.embedContent(text);
        return result.embedding.values;
    } catch (error) {
        console.error("Error generating embedding:", error.message);
        throw new Error("Failed to generate embedding");
    }
};

// Compute cosine similarity between two vectors
const cosineSimilarity = (vecA, vecB) => {
    if (!vecA || !vecB || vecA.length === 0 || vecB.length === 0) return 0;
    if (vecA.length !== vecB.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) return 0;

    return dotProduct / (normA * normB);
};

// Compute text similarity using word overlap (Jaccard-like)
const textSimilarity = (text1, text2) => {
    const words1 = new Set(text1.toLowerCase().split(/\s+/).filter(Boolean));
    const words2 = new Set(text2.toLowerCase().split(/\s+/).filter(Boolean));

    if (words1.size === 0 || words2.size === 0) return 0;

    let intersection = 0;
    for (const word of words1) {
        if (words2.has(word)) intersection++;
    }

    const union = new Set([...words1, ...words2]).size;
    return union === 0 ? 0 : intersection / union;
};

// Compute hybrid score: 0.6 * embedding similarity + 0.4 * text similarity
const hybridScore = (embeddingSim, textSim) => {
    return 0.6 * embeddingSim + 0.4 * textSim;
};

// Generate AI contextual response using Gemini
const generateAIResponse = async (question, faqContext) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `You are a helpful FAQ assistant for FreshersMate. Based on the following FAQ context, provide a clear and helpful answer to the user's question.

FAQ Context:
${faqContext}

User Question: ${question}

Provide a concise, helpful, and friendly response based strictly on the FAQ context above. If the context doesn't contain the answer to the question, politely inform the user that you don't have that specific information and suggest they rephrase or contact an administrator. Do not make up information or answer based on general knowledge if it's not in the context.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Error generating AI response:", error.message);
        throw new Error("Failed to generate AI response");
    }
};

// Generate generic AI response for small talk or general queries
const generateGeneralChat = async (question) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `You are FreshersMate, a friendly and helpful AI assistant for students. 
        
User Question: ${question}

Provide a polite, friendly, and helpful response. If the question is a greeting (like "hi", "hello"), allow yourself to be conversational. If it's a question you can't answer without specific context, politely explain that you are specialized in admin FAQs but will try your best.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Error generating general chat:", error);
        return "I'm having trouble connecting right now. Please try again later.";
    }
};

module.exports = {
    generateEmbedding,
    cosineSimilarity,
    textSimilarity,
    hybridScore,
    generateAIResponse,
    generateGeneralChat,
};
