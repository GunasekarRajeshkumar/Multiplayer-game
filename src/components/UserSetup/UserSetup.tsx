import React, { useState, useEffect } from "react";
import { useUser } from "../../context/UserContext";
import { generateUserId, getAvatarColor } from "../../utils/helpers";
import "./UserSetup.css";

const UserSetup: React.FC = () => {
  const { setUser } = useUser();
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const userId = generateUserId();
    setUser({
      id: userId,
      name: name.trim(),
      avatar: getAvatarColor(userId),
    });
  };

  // Ensure the modal is always visible
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <div className="user-setup-overlay">
      <div className="user-setup-modal">
        <h2>Welcome to Game Hub! 🎮</h2>
        <p>Enter your name to start playing</p>
        <form onSubmit={handleSubmit} className="user-setup-form">
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="user-name-input"
            maxLength={20}
            autoFocus
          />
          <button type="submit" className="user-setup-button" disabled={!name.trim()}>
            Start Playing
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserSetup;
