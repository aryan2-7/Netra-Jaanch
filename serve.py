# python3 serve.py          -> only on this laptop
# python3 serve.py phone    -> https on the wifi, phones only give the camera to https pages
import os
import socket
import socketserver
import ssl
import subprocess
import sys
from http.server import SimpleHTTPRequestHandler

PORT = 8000
PAGE = 'src/camera/'
phone = 'phone' in sys.argv


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript',
        '.mjs': 'text/javascript',
        '.wasm': 'application/wasm',
    }

    def translate_path(self, path):
        # the built app has /model/ at the top, so it has to work here too
        if path.startswith('/model/'):
            path = '/public' + path
        return super().translate_path(path)

    def send_head(self):
        # only the app itself. eye photos, .git and .cert are in this folder too
        allowed = tuple(os.path.join(os.getcwd(), d, '') for d in ('src', 'public'))
        if not self.translate_path(self.path).startswith(allowed):
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

    def handle_error(self, request, client_address):
        pass  # phones drop connections all the time


def wifi_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.connect(('10.255.255.255', 1))  # sends nothing, just picks the right network
    return s.getsockname()[0]


if not phone:
    print(f'http://localhost:{PORT}/{PAGE}', flush=True)
    Server(('127.0.0.1', PORT), Handler).serve_forever()

ip = wifi_ip()
os.makedirs('.cert', exist_ok=True)
subprocess.run([
    'openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '30',
    '-keyout', '.cert/key.pem', '-out', '.cert/cert.pem',
    '-subj', '/CN=netra', '-addext', f'subjectAltName=IP:{ip}',
], check=True, stderr=subprocess.DEVNULL)

server = Server(('0.0.0.0', PORT), Handler)
context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain('.cert/cert.pem', '.cert/key.pem')
# handshake later, in the thread, so one slow phone does not block everyone
server.socket = context.wrap_socket(server.socket, server_side=True, do_handshake_on_connect=False)
print(f'open https://{ip}:{PORT}/{PAGE} on the phone (same wifi)', flush=True)
server.serve_forever()
