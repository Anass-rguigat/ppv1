import { io } from "socket.io-client";
import { getAccessToken } from "./api";

let socket;

export function getSocket() {
  const token = getAccessToken();
  if (!socket || socket.auth?.token !== token) {
    if (socket) socket.disconnect();
    socket = io(import.meta.env.VITE_IMS_SOCKET_URL || "http://localhost:5000", {
      auth: { token },
      withCredentials: true,
    });
  }
  return socket;
}
