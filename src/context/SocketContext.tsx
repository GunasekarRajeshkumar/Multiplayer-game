import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { io, Socket } from "socket.io-client";
import { useUser } from "./UserContext";
import MockSocket from "../utils/mockSocket";

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  currentRoom: string | null;
  setCurrentRoom: (roomId: string | null) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useUser();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);

  useEffect(() => {
    // For development, use mock socket if no server URL
    const serverUrl = (import.meta as any)?.env?.VITE_SOCKET_URL as string | undefined;
    
    // Use real socket if server URL is provided, otherwise use mock
    if (serverUrl && user) {
      const newSocket = io(serverUrl, {
        transports: ["websocket"],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      newSocket.on("connect", () => {
        setIsConnected(true);
        if (user) {
          newSocket.emit("user:join", { userId: user.id, userName: user.name });
        }
      });

      newSocket.on("disconnect", () => {
        setIsConnected(false);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      // Use mock socket for development - always initialize it
      const mockSocket = new MockSocket();
      setSocket(mockSocket as any);
      setIsConnected(true);
    }
  }, [user]);

  const value: SocketContextType = {
    socket,
    isConnected,
    currentRoom,
    setCurrentRoom,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = (): SocketContextType => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within SocketProvider");
  }
  return context;
};

