import React from "react";
import { ChatProvider } from "../../context/ChatContext";
import ChatWindow from "../../components/Chatbot/ChatWindow";

const UserDashboard = () => {
    return (
        <ChatProvider>
            <div className="chatbot-page">
                <div className="chatbot-container">
                    <h1 className="chatbot-heading">FreshersMate - Ask your questions</h1>
                    <div className="bot-label">Bot</div>
                    <ChatWindow />
                </div>
            </div>
        </ChatProvider>
    );
};

export default UserDashboard;
