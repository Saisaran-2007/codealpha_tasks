# CodeAlpha Artificial Intelligence Internship — December Batch

Two web applications for CodeAlpha's Artificial Intelligence internship.

| Task | Project | Description | Live demo |
|---|---|---|---|
| 1 | [Voca — Language Translation Tool](Task1_LanguageTranslator/) | Source/target language selection, MyMemory REST translation, input validation, copy and speech synthesis | [Launch Voca](https://voca-codealpha-saisaran.onrender.com) |
| 2 | [Orbit — FAQ Chatbot](Task2_FAQChatbot/) | Curated fictional library FAQs, NLP preprocessing, TF-IDF, cosine similarity, fallback behavior | [Launch Orbit](https://orbit-codealpha-saisaran.onrender.com) |

Each folder contains its own setup instructions, complete browser interface and Python server, tests, and demo outline. The translator requires external internet access for cross-language calls. Orbit runs locally after installing dependencies.

## Validation
- Seven unit tests per task passed.
- Local HTTP endpoint and static resource checks passed for both.
- JavaScript syntax checks passed.
- Both applications are deployed on Render’s free web service plan with HTTPS.
- Live browser test: Voca successfully translated “Good morning!” from English to Tamil (“காலை வணக்கம்”) using MyMemory directly; Orbit returned the correct curated answer for library opening hours (100% similarity).
- The translator’s Python server connection to MyMemory returned a provider connection error during the first deployment check. The browser translation route is now the primary integration; provider availability and usage limits apply.

Render free services may sleep after inactivity and take time to wake. Orbit uses fictional library FAQs, not actual university policies.
