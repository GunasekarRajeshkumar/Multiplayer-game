import React, { useState, useEffect, useRef } from "react";
import { useSocket } from "../../context/SocketContext";
import { useUser } from "../../context/UserContext";
import { ChatMessage } from "../../types";
import { SOCKET_EVENTS } from "../../utils/socket-events";
import "./ChatBox.css";

interface ChatBoxProps {
  roomId: string;
  messages?: ChatMessage[];
}

const ChatBox: React.FC<ChatBoxProps> = ({ roomId, messages: externalMessages }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(externalMessages || []);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { socket } = useSocket();
  const { user } = useUser();

  useEffect(() => {
    if (externalMessages) {
      setMessages(externalMessages);
    }
  }, [externalMessages]);

  useEffect(() => {
    if (!socket) return;

    const handleMessage = (message: ChatMessage) => {
      setMessages((prev) => [...prev, message]);
    };

    const handleTyping = (data: { userId: string; userName: string }) => {
      if (data.userId !== user?.id) {
        setTypingUsers((prev) => {
          if (!prev.includes(data.userName)) {
            return [...prev, data.userName];
          }
          return prev;
        });

        setTimeout(() => {
          setTypingUsers((prev) => prev.filter((name) => name !== data.userName));
        }, 3000);
      }
    };

    socket.on(SOCKET_EVENTS.CHAT_MESSAGE, handleMessage);
    socket.on(SOCKET_EVENTS.CHAT_TYPING, handleTyping);

    return () => {
      socket.off(SOCKET_EVENTS.CHAT_MESSAGE, handleMessage);
      socket.off(SOCKET_EVENTS.CHAT_TYPING, handleTyping);
    };
  }, [socket, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUsers]);

  const handleSend = () => {
    if (!inputMessage.trim() || !user || !socket) return;

    const message: ChatMessage = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      message: inputMessage.trim(),
      timestamp: Date.now(),
      type: "user",
    };

    socket.emit(SOCKET_EVENTS.CHAT_MESSAGE, { roomId, message });
    setInputMessage("");
    setIsTyping(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleTyping = () => {
    if (!user || !socket || !isTyping) {
      setIsTyping(true);
      socket?.emit(SOCKET_EVENTS.CHAT_TYPING, {
        roomId,
        userId: user?.id,
        userName: user?.name,
      });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket?.emit(SOCKET_EVENTS.CHAT_TYPING_STOP, { roomId, userId: user?.id });
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-box">
      <div className="chat-header">
        <h3>Chat</h3>
        {typingUsers.length > 0 && (
          <span className="typing-indicator">
            {typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing...
          </span>
        )}
      </div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-message ${msg.userId === user?.id ? "own" : ""} ${msg.type === "system" ? "system" : ""}`}
          >
            {msg.type === "user" && (
              <span className="message-author">{msg.userName}:</span>
            )}
            <span className="message-text">{msg.message}</span>
            <span className="message-time">
              {new Date(msg.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container">
        <input
          type="text"
          className="chat-input"
          placeholder="Type a message..."
          value={inputMessage}
          onChange={(e) => {
            setInputMessage(e.target.value);
            handleTyping();
          }}
          onKeyPress={handleKeyPress}
          disabled={!user}
        />
        <button
          className="chat-send-button"
          onClick={handleSend}
          disabled={!inputMessage.trim() || !user}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBox;

