#!/usr/bin/env python3
"""
AI Humanoid Neural Avatar - Robust Multi-Threaded Local Server & Launcher
"""

import http.server
import socketserver
import webbrowser
import os
import sys
import threading
import time

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class ThreadedHTTPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

class RobustHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_GET(self):
        if self.path == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
            return
        try:
            super().do_GET()
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass

    def do_POST(self):
        if self.path == '/api/stt':
            try:
                content_length = int(self.headers.get('Content-Length', 0))
                post_data = self.rfile.read(content_length)
                
                # Check for audio transcription capability
                transcript = ""
                engine_used = "native"
                
                # Try local SpeechRecognition / Whisper if available
                try:
                    import speech_recognition as sr
                    import io
                    
                    audio_bytes = post_data
                    try:
                        from pydub import AudioSegment
                        seg = AudioSegment.from_file(io.BytesIO(post_data))
                        wav_io = io.BytesIO()
                        seg.export(wav_io, format="wav")
                        wav_io.seek(0)
                        audio_bytes = wav_io.read()
                    except Exception:
                        pass

                    r = sr.Recognizer()
                    with sr.AudioFile(io.BytesIO(audio_bytes)) as source:
                        audio = r.record(source)
                        transcript = r.recognize_google(audio)
                        engine_used = "google_neural"
                except Exception as e:
                    pass

                import json
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                response = json.dumps({"success": bool(transcript), "transcript": transcript, "engine": engine_used})
                self.wfile.write(response.encode('utf-8'))
            except Exception as e:
                import json
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
            return
        self.send_response(404)
        self.end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def log_message(self, format, *args):
        # Clean formatted logging
        sys.stdout.write(f"[HTTP] {self.address_string()} - {format%args}\n")

def find_available_port(start_port):
    import socket
    port = start_port
    while port < start_port + 50:
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                s.bind(('', port))
                return port
        except OSError:
            port += 1
    return start_port

def main():
    port = find_available_port(PORT)
    os.chdir(DIRECTORY)

    print("=" * 65)
    print("  [+] AI NEURAL THREAD AVATAR - TARS CORE SERVER")
    print("=" * 65)
    print(f"  * Local Server URL : http://localhost:{port}")
    print(f"  * Assets Directory : {os.path.join(DIRECTORY, 'assets')}")
    print(f"  * Hotkeys in App   : [H] Toggle HUD | [F] Fullscreen | [Space] Mic")
    print("=" * 65)

    def open_browser():
        time.sleep(0.8)
        webbrowser.open(f"http://localhost:{port}")

    threading.Thread(target=open_browser, daemon=True).start()

    with ThreadedHTTPServer(("", port), RobustHandler) as httpd:
        print(f"[*] Multi-threaded server active at http://localhost:{port}\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n[*] Server shutdown gracefully.")
            sys.exit(0)

if __name__ == "__main__":
    main()
