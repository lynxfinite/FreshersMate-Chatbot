import React, { useEffect, useRef } from "react";
import { useChat } from "../../context/ChatContext";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";

const ChatWindow = () => {
    const { messages, isLoading, fetchAnswer } = useChat();
    const messagesEndRef = useRef(null);

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    return (
        <div className="chat-window">
            <div className="chat-messages">
                {messages.map((message) => (
                    <ChatMessage key={message.id} message={message} />
                ))}

                {isLoading && (
                    <div className="chat-message bot">
                        <div className="message-bubble bot-bubble typing-indicator">
                            <span className="dot"></span>
                            <span className="dot"></span>
                            <span className="dot"></span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <ChatInput onSend={fetchAnswer} isLoading={isLoading} />
        </div>
    );
};

export default ChatWindow;
