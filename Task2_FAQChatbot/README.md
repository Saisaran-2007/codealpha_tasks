# Orbit — FAQ Chatbot
CodeAlpha Artificial Intelligence internship — Task 2.

A retrieval-based NLP chatbot for a fictional campus library. Includes a deliberately authored dataset of 15 FAQ topics with alternative phrasings, query normalization, word and character TF-IDF features, cosine similarity, a fallback threshold, and an interactive chat UI.

## Run
Python 3.10+. Create a virtual environment if desired.
```sh
python -m pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:8001. No API key or internet is needed after packages are installed.

## How it works
- `faqs.json`: editable fictional FAQ knowledge base and paraphrases.
- `faq.py`: Unicode normalization and token cleanup; scikit-learn word and character TF-IDF models; weighted cosine similarity (70% word features, 30% character features).
- `app.py`: HTTP API and static website server.
- `static/`: accessible, responsive chat interface. The match score measures text similarity, not a calibrated probability.
- Below similarity 0.24, the bot returns a fallback rather than an unsupported answer.

## Tests
```sh
python -m unittest -v
```
Tests all 15 canonical questions, five paraphrases, a typo, normalization, out-of-domain questions and invalid lengths.

## Demo outline
1. Ask "How many books can I borrow?" then "I lost my card."
2. Show the answer, matched FAQ and similarity score.
3. Try an unrelated question to demonstrate fallback.
4. Explain text preprocessing, TF-IDF vectors, cosine similarity and threshold.
5. Show editable FAQ data and tests.

The library rules are fictional demonstration data, not real university policies. The retrieval model does not perform open-ended reasoning and can still select incorrect FAQs. Expand and validate the dataset before production use.

## Submission
For the December batch, this folder is part of the single `codealpha_tasks` repository. Review and understand the implementation, and acknowledge AI assistance according to internship policy.

## Development disclosure
This implementation was developed with ChatGPT assistance. See the repository-level README for validation limitations.
