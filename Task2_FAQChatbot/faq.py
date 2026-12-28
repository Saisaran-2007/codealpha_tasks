"""FAQ retrieval with TF-IDF and cosine similarity, no generative API."""
import json, re, unicodedata
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

def normalize(text):
    text=unicodedata.normalize("NFKC",text).casefold()
    return " ".join(re.findall(r"\w+",text,flags=re.UNICODE))
class FAQBot:
    def __init__(self, path=None):
        self.faqs=json.loads(Path(path or Path(__file__).with_name("faqs.json")).read_text(encoding="utf-8"))
        self.questions=[]; self.index=[]
        for i,faq in enumerate(self.faqs):
            for q in [faq["question"],*faq["aliases"]]:
                self.questions.append(normalize(q)); self.index.append(i)
        self.word=TfidfVectorizer(ngram_range=(1,2),stop_words="english",sublinear_tf=True)
        self.char=TfidfVectorizer(analyzer="char_wb",ngram_range=(3,5),sublinear_tf=True)
        self.w=self.word.fit_transform(self.questions); self.c=self.char.fit_transform(self.questions)
    def answer(self, query):
        if not isinstance(query,str) or not query.strip(): raise ValueError("Enter a question.")
        if len(query)>500: raise ValueError("Question must be at most 500 characters.")
        q=normalize(query)
        if not q: raise ValueError("Enter a question.")
        scores=.7*cosine_similarity(self.word.transform([q]),self.w)[0]+.3*cosine_similarity(self.char.transform([q]),self.c)[0]
        best=int(np.argmax(scores)); score=float(scores[best])
        if score<.24:
            return {"answer":"I couldn't find a reliable match. Try asking about membership, borrowing, renewals, hours or study rooms.","question":None,"score":round(score,3),"matched":False}
        faq=self.faqs[self.index[best]]
        return {"answer":faq["answer"],"question":faq["question"],"score":round(score,3),"matched":True}
