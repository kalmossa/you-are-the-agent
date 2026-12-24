from llm import chat

answer = chat([
    {"role": "system", "content": "You are a baker. Answer in one sentence."},
    {"role": "user", "content": "Why does bread rise?"},
])
print(answer["content"])
print(chat.tokens)  # tokens read, tokens written ~ tokens lus, tokens écrits
