import { Room, RoomId } from '../types.js';
import { redisStub } from './redisStub.js';
class RoomManager {
  async saveRoom(room: Room): Promise<void> {
    await redisStub.set(`room:${room.id}`, JSON.stringify(room, replacer), 3600);
    await redisStub.set(`pin:${room.pin}`, room.id, 3600);
  }
  async getRoom(roomId: RoomId): Promise<Room | null> {
    const data = await redisStub.get(`room:${roomId}`);
    if (!data) return null;
    return JSON.parse(data, reviver);
  }
  async findRoomByPin(pin: string): Promise<Room | null> {
    const roomId = await redisStub.get(`pin:${pin}`);
    if (!roomId) return null;
    return this.getRoom(roomId);
  }
}
function replacer(key: string, value: unknown) {
  if (value instanceof Map) {
    return {
      dataType: 'Map',
      value: Array.from(value.entries()),
    };
  }
  return value;
}
function reviver(key: string, value: unknown) {
  if (typeof value === 'object' && value !== null && (value as Record<string, unknown>).dataType === 'Map') {
    return new Map((value as { value: [unknown, unknown][] }).value);
  }
  return value;
}
export const roomManager = new RoomManager();