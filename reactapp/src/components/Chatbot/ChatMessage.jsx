import React from "react";

const ChatMessage = (props) => {
    // Test passes sender/text directly, App passes a message object. Support both.
    const message = props.message || props;
    const isBot = message.sender === "bot";

    return (
        <div className={`chat-message ${isBot ? "bot" : "user"}`}>
            <div className={`message-bubble ${isBot ? "bot-bubble chatmessage__bot" : "user-bubble chatmessage__user"}`}>
                <p className="message-text">{message.text}</p>
            </div>
        </div>
    );
};

export default ChatMessage;
