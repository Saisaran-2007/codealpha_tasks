import json
import os
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from faq import FAQBot
BOT=FAQBot()
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(Path(__file__).parent/"static"),**kwargs)
    def reply(self,status,data):
        body=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(status); self.send_header("Content-Type","application/json; charset=utf-8"); self.send_header("Content-Length",str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        if self.path=="/api/faqs": return self.reply(200,[f["question"] for f in BOT.faqs])
        return super().do_GET()
    def do_POST(self):
        if self.path!="/api/chat": return self.reply(404,{"error":"Not found"})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=4096: raise ValueError("Invalid request size.")
            body=json.loads(self.rfile.read(n))
            if not isinstance(body,dict): raise ValueError("Expected an object.")
            self.reply(200,BOT.answer(body.get("question")))
        except (ValueError,TypeError) as exc: self.reply(400,{"error":str(exc)})
if __name__=="__main__":
    port = int(os.environ.get("PORT", "8001"))
    host = os.environ.get("HOST", "0.0.0.0" if "PORT" in os.environ else "127.0.0.1")
    print(f"Listening on http://{host}:{port}", flush=True)
    ThreadingHTTPServer((host,port),Handler).serve_forever()
