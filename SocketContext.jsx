import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const WS_URL = process.env.REACT_APP_WS_URL || "http://localhost:5000";

    socketRef.current = io(WS_URL, { withCredentials: true, autoConnect: true });

    socketRef.current.on("connect",    () => setConnected(true));
    socketRef.current.on("disconnect", () => setConnected(false));

    return () => socketRef.current?.disconnect();
  }, []);

  // Join user-specific room when authenticated
  useEffect(() => {
    if (!socketRef.current || !user) return;
    socketRef.current.emit("join", user._id);
    if (user.role === "admin") socketRef.current.emit("join_admin");
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
