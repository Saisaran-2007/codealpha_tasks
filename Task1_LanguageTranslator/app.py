"""A local HTTP translation application using MyMemory's REST API."""
import html
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

LANGUAGES = {"en":"English","ta":"Tamil","hi":"Hindi","es":"Spanish","fr":"French","de":"German","it":"Italian","pt":"Portuguese","ja":"Japanese","ko":"Korean","zh-CN":"Chinese (Simplified)","ar":"Arabic","bn":"Bengali","ru":"Russian","nl":"Dutch"}
API = "https://api.mymemory.translated.net/get"
def translate(text, source, target, opener=urllib.request.urlopen):
    if not isinstance(text,str) or not text.strip():
        raise ValueError("Enter text to translate.")
    if len(text.encode("utf-8")) > 500:
        raise ValueError("Text exceeds the 500-byte provider limit.")
    if source not in LANGUAGES or target not in LANGUAGES:
        raise ValueError("Select supported languages.")
    if source == target:
        return text
    url = API + "?" + urllib.parse.urlencode({"q":text,"langpair":source+"|"+target})
    try:
        with opener(urllib.request.Request(url,headers={"User-Agent":"CodeAlpha-Translation-Tool/1.0"}), timeout=15) as response:
            data=json.load(response)
        if str(data.get("responseStatus")) != "200":
            raise RuntimeError("Translation provider unavailable or quota exceeded.")
        result=data.get("responseData",{}).get("translatedText")
        if not isinstance(result,str) or not result.strip():
            raise RuntimeError("Provider returned no translation.")
        return html.unescape(result)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise RuntimeError("Could not reach the translation provider. Check your connection and try again.") from exc

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(Path(__file__).parent/"static"),**kwargs)
    def reply(self,status,data):
        body=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(status); self.send_header("Content-Type","application/json; charset=utf-8"); self.send_header("Content-Length",str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        if self.path=="/api/languages": return self.reply(200, LANGUAGES)
        return super().do_GET()
    def do_POST(self):
        if self.path!="/api/translate": return self.reply(404,{"error":"Not found"})
        try:
            length=int(self.headers.get("Content-Length","0"))
            if not 0<length<=4096: raise ValueError("Invalid request size.")
            body=json.loads(self.rfile.read(length))
            if not isinstance(body,dict): raise ValueError("Expected an object.")
            self.reply(200,{"translation":translate(body.get("text"),body.get("source"),body.get("target"))})
        except (ValueError,TypeError,KeyError) as exc: self.reply(400,{"error":str(exc)})
        except RuntimeError as exc: self.reply(502,{"error":str(exc)})
if __name__=="__main__":
    port = int(os.environ.get("PORT", "8000"))
    host = os.environ.get("HOST", "0.0.0.0" if "PORT" in os.environ else "127.0.0.1")
    print(f"Listening on http://{host}:{port}", flush=True)
    ThreadingHTTPServer((host,port),Handler).serve_forever()
