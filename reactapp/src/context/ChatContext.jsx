import React, { createContext, useContext, useState } from "react";
import API from "../apiConfig";

const ChatContext = createContext();

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: "Hello! I’m FreshersMate. How can I help you today?",
            sender: "bot",
        },
    ]);
    const [isLoading, setIsLoading] = useState(false);

    const addMessage = (msg) => {
        setMessages((prev) => [...prev, { id: Date.now(), text: msg, sender: "user" }]);
    };

    const addBotReply = (text) => {
        setMessages((prev) => [
            ...prev,
            { id: Date.now() + 1, text, sender: "bot" },
        ]);
    };

    const fetchAnswer = async (input) => {
        if (!input.trim()) return;

        addMessage(input);
        setIsLoading(true);

        try {
            const token = localStorage.getItem("token");
            const res = await API.post("/user/chat", { question: input });
            const { answer } = res.data;
            addBotReply(answer);
        } catch (error) {
            addBotReply(
                error.response?.data?.message ||
                "Sorry, something went wrong. Please try again."
            );
        } finally {
            setIsLoading(false);
        }
    };

    const clearMessages = () => {
        setMessages([
            {
                id: 1,
                text: "Hello! I’m FreshersMate. How can I help you today?",
                sender: "bot",
            },
        ]);
    };

    const value = {
        messages,
        isLoading,
        addMessage,
        addBotReply,
        fetchAnswer,
        clearMessages,
    };

    return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export default ChatContext;
