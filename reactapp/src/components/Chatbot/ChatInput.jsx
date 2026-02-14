import React, { useState } from "react";

const ChatInput = ({ onSend = () => { }, isLoading }) => {
    const [input, setInput] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSend(input.trim());
            setInput("");
        }
    };

    return (
        <form className="chat-input-form" onSubmit={handleSubmit}>
            <div className="chat-input-container">
                <input
                    type="text"
                    className="chat-input"
                    placeholder="Type your message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    className="chat-send-btn"
                    disabled={!input.trim() || isLoading}
                    onClick={handleSubmit}
                >
                    Send
                </button>
            </div>
        </form>
    );
};

export default ChatInput;
