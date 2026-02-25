import { Injectable } from '@nestjs/common';
import { WebSocketGateway, SubscribeMessage, MessageBody, ConnectedSocket, OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { WebSocketServer } from '@nestjs/websockets';

interface CollabUser {
    id: string;
    name: string;
    color: string;
    noteId: string;
}

interface CursorUpdate {
    userId: string;
    x: number;
    y: number;
}

interface ContentChange {
    userId: string;
    noteId: string;
    content: string;
    timestamp: number;
}

@WebSocketGateway({
    namespace: '/collaborate',
    cors: { origin: '*' },
})
export class CollaborationGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private activeUsers = new Map<string, CollabUser>();

    handleConnection(client: Socket) {
        console.log(`Client connected to collaboration: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        this.activeUsers.delete(client.id);
        this.server.emit('user-left', { socketId: client.id });
        console.log(`Client disconnected: ${client.id}`);
    }

    @SubscribeMessage('join-note')
    handleJoinNote(
        @MessageBody() data: { noteId: string; userName: string },
        @ConnectedSocket() client: Socket,
    ) {
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
        const user: CollabUser = {
            id: client.id,
            name: data.userName,
            color: colors[Math.floor(Math.random() * colors.length)],
            noteId: data.noteId,
        };

        this.activeUsers.set(client.id, user);
        client.join(data.noteId);

        // Notify others in the room
        this.server.to(data.noteId).emit('user-joined', user);
        // Send existing users to newcomer
        const roomUsers = Array.from(this.activeUsers.values()).filter(u => u.noteId === data.noteId);
        client.emit('room-state', { users: roomUsers });

        return user;
    }

    @SubscribeMessage('cursor-move')
    handleCursorMove(
        @MessageBody() data: CursorUpdate,
        @ConnectedSocket() client: Socket,
    ) {
        const user = this.activeUsers.get(client.id);
        if (!user) return;
        client.to(user.noteId).emit('cursor-update', { ...data, userId: client.id });
    }

    @SubscribeMessage('content-change')
    handleContentChange(
        @MessageBody() data: ContentChange,
        @ConnectedSocket() client: Socket,
    ) {
        const user = this.activeUsers.get(client.id);
        if (!user) return;
        // Broadcast change to all other users in the same note room
        client.to(user.noteId).emit('remote-change', {
            ...data,
            authorName: user.name,
            authorColor: user.color,
        });
    }
}
