from __future__ import annotations

from datetime import datetime, timezone
from fastapi import WebSocket

from shared.schemas import PlayerState, UserRole, WsClientEvent, WsServerEvent


class RoomManager:
    def __init__(self) -> None:
        self.rooms: dict[str, dict[str, tuple[WebSocket, PlayerState]]] = {}

    async def connect(
        self,
        room_code: str,
        client_id: str,
        websocket: WebSocket,
        display_name: str = "Quant Trader",
        role: UserRole = UserRole.TRADER,
    ) -> PlayerState:
        await websocket.accept()
        room = self.rooms.setdefault(room_code, {})
        palette = ["#0F4C81", "#059669", "#D9480F", "#7C3AED", "#0284C7"]
        color = palette[len(room) % len(palette)]
        player = PlayerState(
            client_id=client_id,
            display_name=display_name,
            role=role,
            position=(0.0, 0.0, 6.2),
            rotation_y=0.0,
            active_station=None,
            avatar_color=color,
        )
        room[client_id] = (websocket, player)

        # Send full room state to the newly connected client
        await self.send_personal(
            websocket,
            WsServerEvent(
                type="room_state",
                room_code=room_code,
                client_id=client_id,
                players=[p for _, p in room.values()],
                timestamp=datetime.now(timezone.utc),
            ),
        )

        # Notify others
        await self.broadcast(
            room_code,
            WsServerEvent(
                type="player_joined",
                room_code=room_code,
                client_id=client_id,
                player=player,
                players=[p for _, p in room.values()],
                timestamp=datetime.now(timezone.utc),
            ),
            exclude_client=client_id,
        )
        return player

    async def disconnect(self, room_code: str, client_id: str) -> None:
        room = self.rooms.get(room_code)
        if not room or client_id not in room:
            return
        del room[client_id]
        if not room:
            del self.rooms[room_code]
            return
        await self.broadcast(
            room_code,
            WsServerEvent(
                type="player_left",
                room_code=room_code,
                client_id=client_id,
                players=[p for _, p in room.values()],
                timestamp=datetime.now(timezone.utc),
            ),
        )

    async def handle_event(self, room_code: str, client_id: str, event: WsClientEvent) -> None:
        room = self.rooms.get(room_code)
        if not room or client_id not in room:
            return
        ws, player = room[client_id]

        if event.type == "join":
            if event.display_name:
                player.display_name = event.display_name[:40]
            if event.role:
                player.role = event.role
            room[client_id] = (ws, player)
            await self.broadcast(
                room_code,
                WsServerEvent(
                    type="room_state",
                    room_code=room_code,
                    client_id=client_id,
                    players=[p for _, p in room.values()],
                    timestamp=datetime.now(timezone.utc),
                ),
            )
            return

        if event.type in ("move", "station"):
            if event.position is not None:
                player.position = event.position
            if event.rotation_y is not None:
                player.rotation_y = event.rotation_y
            if event.type == "station":
                player.active_station = event.active_station
            room[client_id] = (ws, player)
            await self.broadcast(
                room_code,
                WsServerEvent(
                    type="player_moved",
                    room_code=room_code,
                    client_id=client_id,
                    player=player,
                    timestamp=datetime.now(timezone.utc),
                ),
                exclude_client=client_id,
            )
            return

        if event.type == "chat" and event.message:
            await self.broadcast(
                room_code,
                WsServerEvent(
                    type="chat",
                    room_code=room_code,
                    client_id=client_id,
                    sender_name=player.display_name,
                    message=event.message[:500],
                    timestamp=datetime.now(timezone.utc),
                ),
            )
            return

        if event.type == "chart_sync" and event.tv_symbol:
            await self.broadcast(
                room_code,
                WsServerEvent(
                    type="chart_sync",
                    room_code=room_code,
                    client_id=client_id,
                    sender_name=player.display_name,
                    tv_symbol=event.tv_symbol[:40],
                    timestamp=datetime.now(timezone.utc),
                ),
                exclude_client=client_id,
            )
            return

        if event.type == "screen_signal" and event.signal_payload is not None:
            await self.broadcast(
                room_code,
                WsServerEvent(
                    type="screen_signal",
                    room_code=room_code,
                    client_id=client_id,
                    sender_name=player.display_name,
                    signal_payload=event.signal_payload,
                    timestamp=datetime.now(timezone.utc),
                ),
                exclude_client=client_id,
            )

    async def send_personal(self, websocket: WebSocket, event: WsServerEvent) -> None:
        await websocket.send_json(event.model_dump(mode="json"))

    async def broadcast(
        self, room_code: str, event: WsServerEvent, exclude_client: str | None = None
    ) -> None:
        room = self.rooms.get(room_code)
        if not room:
            return
        payload = event.model_dump(mode="json")
        dead_clients: list[str] = []
        for cid, (ws, _) in list(room.items()):
            if exclude_client and cid == exclude_client:
                continue
            try:
                await ws.send_json(payload)
            except Exception:
                dead_clients.append(cid)
        for cid in dead_clients:
            room.pop(cid, None)


room_manager = RoomManager()
