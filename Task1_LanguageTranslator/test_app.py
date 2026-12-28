import io,json,unittest,urllib.error,urllib.parse
from app import translate
class TranslationTests(unittest.TestCase):
    def test_provider_request(self):
        def fake(req,timeout):
            params=urllib.parse.parse_qs(urllib.parse.urlparse(req.full_url).query)
            self.assertEqual(params,{"q":["Hello & hi"],"langpair":["en|ta"]})
            self.assertEqual(timeout,15)
            return io.BytesIO(json.dumps({"responseStatus":200,"responseData":{"translatedText":"வணக்கம் &amp; ஹாய்"}}).encode())
        self.assertEqual(translate("Hello & hi","en","ta",fake),"வணக்கம் & ஹாய்")
    def test_same_language(self):
        self.assertEqual(translate("hello","en","en"),"hello")
    def test_blank(self):
        with self.assertRaises(ValueError): translate("  ","en","ta")
    def test_utf8_limit(self):
        with self.assertRaises(ValueError): translate("அ"*167,"ta","en")
    def test_invalid_language(self):
        with self.assertRaises(ValueError): translate("hello","bad","en")
    def test_provider_failure(self):
        def fake(*args,**kwargs): raise urllib.error.URLError("offline")
        with self.assertRaises(RuntimeError): translate("hello","en","ta",fake)
    def test_quota(self):
        def fake(*args,**kwargs): return io.BytesIO(b'{"responseStatus":429}')
        with self.assertRaises(RuntimeError): translate("hello","en","es",fake)
if __name__=="__main__": unittest.main()
