# tokens
title: Tokens: what the model really reads
short: The model sees neither letters nor words, only pieces of text. You pay by the piece, and space is limited.

Ask a model how many r's there are in "strawberry". If it hesitates, it isn't stupid: it doesn't see the letters. Before it reaches the model, your text is cut into pieces, called **tokens**, and each piece becomes a number.

Here are real counts, measured with qwen3.5:9b:

| Text | Tokens |
|---|---|
| `hello` | 1 |
| `The invoice was paid yesterday.` | 6 |
| `La facture a été payée hier.` | 8 |
| `unbelievable` | 3 |
| `12/24/2026` | 10 |
| 🎄 | 3 |
| Four spaces | 1 |
| `{"name": "read_mail", "arguments": {"id": 42}}` | 17 |

## What this tells you

- **A common word fits in one token.** A rare one is cut into pieces.
- **Other languages cost more than English** to say the same thing, because models have seen more English. Here, French takes a third more.
- **Digits and punctuation take up room.** One date: ten tokens. A big JSON full of braces and quotes: a lot.
- **Every model has its own way of cutting.** A count made for one isn't valid for another.

For a rough estimate: four characters per token in English. For a true count, read the number the API gives you after each call, or use the counting tool of the provider.

## The price

Providers show a price per million tokens, and there are two of them: **input** (what the model reads) and **output** (what it writes), often five times dearer. For an agent, input still dominates: it reads the whole conversation again at every step.

```py
def price(read, written, price_in, price_out):  # prices are per million
    return (read * price_in + written * price_out) / 1_000_000

price(40_000, 500, 1.0, 5.0)  # 0.0425: reading is 94% of the bill
```

!trap "Answer in fewer words" cuts the small half of the bill. If your agent is expensive, first look at what it keeps reading: endless rules, tool descriptions, old results nobody removed.

@links
- [OpenAI's tokenizer](https://platform.openai.com/tokenizer): paste a text, see the pieces.
- [The Hugging Face course on tokenizers](https://huggingface.co/learn/llm-course/chapter6/1): how they are made.

? Why can a model get the letters of a word wrong?
- It never learned to count | It counts things it can see fairly well.
+ It gets pieces of words, not letters | "Strawberry" is two or three numbers to the model. The letters are gone.
- It reads too fast | Speed has nothing to do with it.

? A twenty-step agent costs too much. Where do you look first?
- The length of its answers | That's the small part, even though each token costs more there.
+ What it reads again at every step | The rules, the tools and the history are read twenty times.
- The language of the interface | It matters a little, but nothing next to the reading.

? You counted 1,000 tokens with model A. How many for model B?
- 1,000 as well | Each family of models cuts text in its own way.
+ You have to count again with B | The same text can be clearly longer or clearly shorter.
- The number of words | A word is often more than one token.

# next-token
title: It guesses what comes next, one piece at a time
short: A model works out how likely each possible next piece is, picks one, and starts again. That explains its talents and its inventions.

A language model does one single thing: given a text, it gives a probability to every token that could come next. One is picked, added to the text, and it starts again. An answer of a hundred tokens is this small calculation done a hundred times.

@demo temperature

## Temperature

That's the setting you've just moved. At **0**, the most likely token always wins. The higher you go, the more the others get a chance. To call tools or extract data, stay low. To find ten ideas for a name, go up a little.

Two useful details:

- Even at 0, two identical calls can give different texts, because of the way servers group their calculations. Build nothing that relies on an answer being the same word for word.
- Some recent models no longer let you set the temperature. They offer a level of effort instead. Check the docs of yours.

## Why it makes things up

Nothing in this calculation says "this is true". It says "this is a likely continuation". Ask for Nora's booking number: some digits are very likely after "The number is", so it writes some. That's called a **hallucination**. It isn't a breakdown. It's the normal way of working, applied to a question it has no answer to.

Three remedies, all covered in detail later:

1. Give it the information, through a tool or a document.
2. Tell it that it's allowed to answer "I don't know".
3. Check with code whatever code can check.

## What about the transformer?

It's the name of the architecture that does this calculation. The idea to remember is **attention**. For each token, the model looks at all the ones before it and decides which of them matter. In "Nora lost her key, so she calls the host", attention is what links "she" to Nora. Two consequences for you:

- the model can use any part of the text, even very far back;
- the more text there is, the more things have to share that attention. We come back to this with [[context-rot|context rot]].

The model learned all this from a huge amount of text, up to a given date. It doesn't know what happened afterwards, unless you give it something to read.

@links
- [The illustrated transformer](https://jalammar.github.io/illustrated-transformer/): the explanation in drawings that everybody quotes.
- [Neural networks, by 3Blue1Brown](https://www.3blue1brown.com/topics/neural-networks): if you'd like to see the maths move.

? You want your agent to choose the right tool as steadily as possible. Which temperature?
+ Close to 0 | You keep the most likely choices, with the least chance involved.
- Close to 1 | Useful for varied ideas, not for choosing a tool.
- It makes no difference | It does: it sets how much is left to chance.

? The model gives a booking number that doesn't exist. Why?
- It lies to be helpful | It has no intentions: it writes a likely continuation.
- Its database is damaged | It has no database to look into.
+ Some digits were likely at that point, and nothing gave it the real ones | Give it a tool to look them up, and the right to say it doesn't know.

? At temperature 0, can you count on the same answer word for word?
- Yes, always | In practice, small differences still happen.
+ No, write code that accepts variations | Compare the meaning or the fields, not the exact sentence.
- Yes, with a paid model | Paid or free, it happens just the same.

# context-window
title: The context window
short: Everything the model can read and write in one go fits in a limited space. What isn't in it doesn't exist.

Picture a desk. You can only work with the papers on it. When it's full, you have to put one away before adding another. The **context window** is that desk, measured in tokens.

```flow
data: The rules -- always there
data: The tools -- their descriptions
person: The conversation -- from the start
tool: The results -- often the biggest part
model: The answer -- it takes room too
```

Everything is in there: the rules, the descriptions of the tools, each message, each result, the documents, **and the answer to come**. If the window holds 200,000 tokens and you fill 199,000, a thousand are left for the answer.

## Very different sizes

The large online models go from 200,000 to a million tokens, sometimes more. A model on your own computer is often set much lower to fit in memory: with Ollama, the setting is `num_ctx`, and our `llm.py` file uses 8,192.

!trap When Ollama's window overflows, it cuts off the beginning without a word. Your agent "forgets" its rules and you search for an hour. Always compare the number of tokens read with the size you set.

## The output limit

This is a second ceiling, on the answer alone. It's called `max_tokens`, `max_output_tokens` or `num_predict`, depending on the API. When the model reaches it, it stops **in the middle of a sentence**, or in the middle of a JSON. The API tells you: the stop reason is `length` or `max_tokens` instead of `stop`.

```py
if answer["done_reason"] == "length":
    raise ValueError("The answer was cut off: raise the limit or ask for less")
```

Always read this stop reason before you use the answer. It takes one line, and saves you some very puzzling bugs.

## Bigger isn't free

A window of a million tokens doesn't mean you should fill it. The more text you put in, the dearer and slower it gets, and the more likely the model is to miss what matters. The right habit: put in **what this step needs**, and nothing else. The whole of [[context-engineering|chapter 5]] is about that.

@links
- [Context windows, Claude docs](https://platform.claude.com/docs/en/build-with-claude/context-windows)

? What takes up room in the context window?
- Only the last message | The model reads the whole conversation at each call.
- The messages, but not the tools | The descriptions of the tools are there too, at every call.
+ Everything: rules, tools, messages, results and answer | It's one shared space.

? The JSON you got stops in the middle of a word. What do you check first?
- The temperature | It changes the choice of words, not the length.
+ The stop reason | `length` or `max_tokens` means the output limit cut the answer.
- The API key | With a wrong key, you'd have received nothing.

? Your local agent forgets its rules after ten messages. What's the most likely cause?
+ The window is set too small and the beginning gets cut | Compare the tokens read with `num_ctx`.
- The model got bored | It doesn't get tired: every call is new.
- The file of the model is damaged | It would answer nonsense from the first message.

# reasoning-models
title: Models that think first
short: Some models write a draft before they answer. Better on hard problems, slower and dearer on easy ones.

Give someone a problem and demand the answer within a second: they'll be wrong more often than if you hand them some scrap paper. A **reasoning** model has learned to write on that scrap paper. It first produces thinking tokens, then the answer.

## What it changes for you

- **Quality** goes up on anything that takes several moves: maths, code, planning, instructions that pull in different directions.
- **Time** goes up too: a few seconds, sometimes minutes before the first visible word.
- **The price** follows, because thinking tokens are billed as output, even when you're only shown a summary.

## Setting the effort

Most APIs have a knob: `effort`, `reasoning_effort` or `think`, with levels such as *low*, *medium* and *high*. On recent models, it sets more than the length of the draft: at low effort, the model also calls fewer tools and explains less.

| Work | Effort |
|---|---|
| Put a message in a category | None or low |
| Answer with the page in front of it | Low |
| Choose between several tools, step by step | Medium |
| Find the cause of a bug, plan a migration | High |

Don't guess: try two levels on [[first-eval|your test cases]], and keep the lowest one that passes.

## Inside an agent loop

The model thinks, asks for a tool, reads the result, thinks again. Many APIs give you its thinking blocks in the answer. If the docs ask you to send them back in the next call, do so **without touching them**: otherwise the model loses the thread of its plan between two tools.

!trap The draft isn't a confession. A model can write one line of reasoning and answer for another reason. Use it to hunt for a bug, not as proof that the answer is right.

## What about "think step by step"?

It was the most famous trick of 2023. With a reasoning model, it's nearly useless: it already does it. With a small model that doesn't reason, asking for the steps or the proof first still helps, and that's what we'll do for [[structured-outputs|structured outputs]].

@links
- [Effort, Claude docs](https://platform.claude.com/docs/en/build-with-claude/effort)
- [Reasoning models, OpenAI docs](https://developers.openai.com/api/docs/guides/reasoning)

? You sort ten thousand messages a day into four categories. Which setting do you try first?
- The highest effort, to be safe | You pay for a long draft on an easy question.
+ No thinking, or low effort | It's quick and cheap. Go up only if the tests call for it.
- Three reasoning models that vote | First measure the simplest thing.

? Thinking tokens are…
- free, since you don't see them | They're produced, so they're billed.
+ billed as output | Often the biggest surprise of the first bill.
- counted as input | It's text the model writes, not text it reads.

? Can you use the displayed reasoning as proof that the answer is right?
- Yes, it shows how the model found it | It shows a plausible text, not necessarily the real cause.
+ No, check the answer itself | A test, a calculation, a source: those are proofs.
- Yes, at high effort | Longer doesn't mean more faithful.

# choose-a-model
title: Choosing a model
short: Start from your task and your limits, take three candidates, and let your own tests decide.

The wrong way: take the first one on a leaderboard. The right way: write twenty examples of *your* problem, run them through three models, and look. It takes an afternoon, and at last you know why you chose.

## First, what rules a model out

- **May the data leave?** Medical files, company secrets: sometimes you need a specific place to host it, in Europe, or on your own servers.
- **Can it call tools?** Not all of them do it well, especially the small ones.
- **How big is the window?** A two-hundred-page contract doesn't fit everywhere.
- **How long can people wait?** A voice on the phone can't wait ten seconds.
- **Which languages? Images? Audio?**

## Then, the usual triangle

Quality, price, speed. Two of them are easy to get. Providers generally sell three sizes, from small and fast to large and slow. The most common mistake is to use the large one everywhere. Often, a large model decides and small ones do the simple work.

## Open or closed?

| | Closed model, through an API | Open-weight model |
|---|---|---|
| Examples | Claude, GPT, Gemini | Qwen, Llama, Mistral, DeepSeek, gpt-oss |
| Getting started | A key and ten lines | A machine, or a hosting company |
| Data | It goes to the provider | It can stay with you |
| Cost | Per token | Per server: worth it if you keep it busy |
| Change | A model can be withdrawn | The file is yours, it never moves |

"Open weights" doesn't always mean "free to use": read the licence before you sell something with it.

## The model isn't everything

The same model does much better in a good harness. And two models with the same score don't go wrong in the same places. We had two small models play the missions of our game: 17 passed out of 60 for one, 19 for the other. But the first pays the same invoice twice, and the second makes something up nearly half the time when it doesn't have the answer. The figures are on the [page of the project](https://github.com/kalmossa/you-are-the-agent). If you change models, run your tests again. And before you pay more, improve your tools and your context.

!job Keep a record of your decision: the candidates, the cases, the scores, the price. In six months a new model will come out, and you'll be able to redo the comparison in an hour.

@links
- [Artificial Analysis](https://artificialanalysis.ai): quality, price and speed side by side.
- [Arena](https://lmarena.ai): people vote between two anonymous answers.
- [The Ollama library](https://ollama.com/library): open models to try at home.

? What's the best way to choose between three models?
- Take the first on the leaderboard | It's first on other people's questions, not on yours.
+ Run all three on twenty cases of your problem | You measure what really matters to you.
- Take the most expensive | A smaller model is often enough.

? A clinic refuses to let its files leave its servers. Which way do you go?
+ An open-weight model, installed on its side | The data doesn't leave. The clinic runs the machine.
- Any API, with a prompt that says "keep it secret" | The text still goes to the provider.
- No model will do | Open models run very well on site.

? Your agent fails 3 times out of 10. What do you do before taking a bigger model?
- Nothing, that's the limit of the model | You can't know until you've read the failures.
+ Read the failures, then fix the tools, the rules and the context | The cause is often there, and it costs nothing more per call.
- Raise the temperature | That adds chance, not quality.

# prompt-or-train
title: Prompt, documents or training?
short: Three ways to adapt a model. In this order: the prompt, then the documents, then training, only if the first two aren't enough.

"We should train a model on our data." You'll hear this sentence in your first week. Most of the time, the person means: "we'd like it to know our documents". And for that, you don't train.

## Three levers

| You want it to… | Lever | How long |
|---|---|---|
| Follow an instruction, a tone, a format | The **prompt** | A minute |
| Know your documents, always up to date | **Give them to read** ([[rag|RAG]] or tools) | A day |
| Pick up a habit you can't describe, at a large scale | **Training** (*fine-tuning*) | Weeks |

## Why not training first?

Training a ready-made model on your examples changes its *behaviour*: its style, its way of sorting, its format. It's a poor way to teach it *facts*. It remembers them badly, mixes them up, can't quote a source, and the day the price of a late check-out changes, you have to start again.

You also need hundreds of clean examples, a test set, and someone to redo the work for every new model.

## When it's worth it

- A narrow task, repeated millions of times, where a small trained model replaces a large one and cuts the bill.
- A style or a way of sorting that you can't explain, but have a thousand good examples of.
- A model that must run on a small device.

Two words you'll come across: **LoRA**, a light way of training that only adds a few small settings to the model; and **distillation**, when a small model learns to imitate the answers of a large one. Check that the provider's terms allow it.

!job When someone asks for training, answer with a question: "What did we measure with a good prompt and the right documents?" If there's no number, that's your first task.

@links
- [The Hugging Face course](https://huggingface.co/learn/llm-course): for the day you want to train.
- [Model optimization, OpenAI docs](https://developers.openai.com/api/docs/guides/model-optimization): in which order to go about it.

? A hotel wants its assistant to know the prices, which change every month. What do you suggest?
- Train it every month | Expensive, slow, and it will mix old and new prices.
+ Give it a tool that reads today's prices | Always up to date, and you can show where the answer comes from.
- Write everything in the prompt, once and for all | It will be wrong by next month.

? What is training an existing model most useful for?
+ Picking up a narrow habit, repeated millions of times | A small trained model can then replace a large one.
- Remembering a product catalogue | Facts are given to read, not trained.
- Fixing a badly written prompt | Fix the prompt: it's free and takes effect at once.

? Prompt, documents or training: where do you start?
- With training, since it's the most powerful | It's also the longest, and the hardest to maintain.
- With documents | Often useful, but a clear instruction may be enough.
+ With the prompt, and test cases to measure it | You'll soon see what is really missing.
