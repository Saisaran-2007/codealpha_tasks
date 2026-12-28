# CodeAlpha Artificial Intelligence Internship — December Batch

Two web applications for CodeAlpha's Artificial Intelligence internship.

| Task | Project | Description |
|---|---|---|
| 1 | [Voca — Language Translation Tool](Task1_LanguageTranslator/) | Source/target language selection, MyMemory REST translation, input validation, copy and speech synthesis |
| 2 | [Orbit — FAQ Chatbot](Task2_FAQChatbot/) | Curated fictional library FAQs, NLP preprocessing, TF-IDF, cosine similarity, fallback behavior |

Each folder contains its own setup instructions, complete browser interface and Python server, tests, and demo outline. The translator requires external internet access for cross-language calls. Orbit runs locally after installing dependencies.

## Validation
- Seven unit tests per task passed.
- Local HTTP endpoint and static resource checks passed for both.
- JavaScript syntax checks passed.
- Cross-language live translation provider call and browser rendering were not verified in the restricted development environment. The translation provider is mocked in the unit tests.

Orbit uses fictional library FAQs, not actual university policies.
