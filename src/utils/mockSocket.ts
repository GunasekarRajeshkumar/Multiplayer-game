// Mock WebSocket implementation for multiplayer functionality
// In production, this would connect to a real WebSocket server

export interface SocketEvent {
  type: string;
  data: any;
}

type EventCallback = (data: any) => void;

class MockSocket {
  private listeners: Map<string, EventCallback[]> = new Map();
  private connected: boolean = false;
  private userId: string;

  constructor() {
    this.userId = `user_${Math.random().toString(36).substr(2, 9)}`;
    // Simulate connection
    setTimeout(() => {
      this.connected = true;
      this.trigger("connect", { id: this.userId });
    }, 100);
  }

  on(event: string, callback: EventCallback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback?: EventCallback) {
    if (!this.listeners.has(event)) return;
    if (callback) {
      const callbacks = this.listeners.get(event)!;
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    } else {
      this.listeners.delete(event);
    }
  }

  once(event: string, callback: EventCallback) {
    const onceCallback = (data: any) => {
      callback(data);
      this.off(event, onceCallback);
    };
    this.on(event, onceCallback);
  }

  emit(event: string, data?: any) {
    // Simulate server responses
    setTimeout(() => {
      if (event === "room:create" || event === "create-room") {
        const newRoomId =
          data?.roomId || `room_${Math.random().toString(36).substr(2, 9)}`;
        this.trigger("room:created", {
          roomId: newRoomId,
          userId: this.userId,
        });
        this.trigger("room:joined", { roomId: newRoomId, userId: this.userId });
      } else if (event === "room:join" || event === "join-room") {
        this.trigger("room:joined", {
          roomId: data?.roomId,
          userId: this.userId,
        });
      } else if (event === "user:join") {
        // User joined
      } else if (event === "game-action") {
        this.trigger("game:state:update", { ...data, userId: this.userId });
      } else if (event === "chat:message" || event === "chat-message") {
        this.trigger("chat:message", {
          ...data,
          userId: this.userId,
          timestamp: Date.now(),
        });
      } else if (event === "pictionary:stroke") {
        this.trigger("pictionary:stroke", { ...data, userId: this.userId });
      } else if (event === "pictionary:guess") {
        this.trigger("pictionary:guess", { ...data, userId: this.userId });
      } else if (event === "battleship:attack") {
        this.trigger("battleship:hit", {
          ...data,
          hit: Math.random() > 0.5,
          userId: this.userId,
        });
      } else if (event === "cards:bet") {
        this.trigger("cards:bet", { ...data, userId: this.userId });
      }
    }, 50);
  }

  private trigger(event: string, data: any) {
    const callbacks = this.listeners.get(event) || [];
    callbacks.forEach((cb) => cb(data));
  }

  disconnect() {
    this.connected = false;
    this.trigger("disconnect", {});
  }

  close() {
    this.disconnect();
  }

  getUserId(): string {
    return this.userId;
  }

  get isConnected(): boolean {
    return this.connected;
  }
}

export default MockSocket;
export const createMockSocket = () => new MockSocket();
