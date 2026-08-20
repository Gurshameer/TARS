"""
Example: Controlling the AI Avatar from Python (WebSocket or Web API)
Demonstrates sending state updates (Idle, Listening, Thinking, Speaking) and speech triggers.
"""

import asyncio
import json
import time

try:
    import websockets
except ImportError:
    print("[!] Install 'websockets' via: pip install websockets")
    websockets = None

CONNECTED_CLIENTS = set()

async def ws_handler(websocket):
    CONNECTED_CLIENTS.add(websocket)
    print(f"[+] Avatar client connected from {websocket.remote_address}")
    try:
        async for message in websocket:
            data = json.loads(message)
            print(f"[*] Received from Avatar: {data}")
    except Exception as e:
        print(f"[-] Client disconnected: {e}")
    finally:
        CONNECTED_CLIENTS.remove(websocket)

async def broadcast_command(command_dict):
    if not CONNECTED_CLIENTS:
        print("[!] No avatar client connected.")
        return
    message = json.dumps(command_dict)
    for ws in list(CONNECTED_CLIENTS):
        try:
            await ws.send(message)
        except Exception:
            pass

async def demo_ai_loop():
    """Simulates an AI thinking, speaking, and idling cycle"""
    while True:
        await asyncio.sleep(5)
        if not CONNECTED_CLIENTS:
            continue

        print("\n--- [AI Flow: User Asked a Question] ---")
        
        # 1. AI is Listening
        print("1. Setting State: LISTENING")
        await broadcast_command({"type": "state", "state": "listening"})
        await asyncio.sleep(3)

        # 2. AI is Thinking
        print("2. Setting State: THINKING")
        await broadcast_command({"type": "state", "state": "thinking"})
        await asyncio.sleep(3)

        # 3. AI is Replying (Speaking)
        print("3. AI is Speaking reply")
        await broadcast_command({
            "type": "speak",
            "text": "Neural synthesis complete. All quantum threads are aligned."
        })
        await asyncio.sleep(6)

        # 4. Return to Idle
        print("4. Returning to IDLE")
        await broadcast_command({"type": "state", "state": "idle"})

async def main():
    if not websockets:
        return

    print("=" * 60)
    print("  AI AVATAR PYTHON CONTROLLER (WEBSOCKET SERVER ON :8765)")
    print("=" * 60)

    server = await websockets.serve(ws_handler, "localhost", 8765)
    print("[*] WebSocket server ready on ws://localhost:8765")
    print("[*] In your browser app, call: avatarBridge.connectWebSocket('ws://localhost:8765')")
    
    # Run the demo loop concurrently
    await asyncio.gather(server.wait_closed(), demo_ai_loop())

if __name__ == "__main__":
    if websockets:
        asyncio.run(main())
