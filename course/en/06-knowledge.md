# embeddings
title: Embeddings: searching by meaning
short: An embedding turns a text into a list of numbers, so that two texts with a similar meaning give similar lists.

The guest writes: "What can I boil my pasta in?" The guide says: "There is no saucepan." Not one word in common. An ordinary search finds nothing. And yet it's the right page.

An **embedding** solves this. A small model reads the text and returns a list of numbers, often between 384 and 3,072 of them: a **vector**. It was trained so that texts with a similar meaning land in the same place.

@demo vectors

## Measuring the distance

You usually compare the **direction** of two vectors, with cosine similarity: 1 for the same direction, 0 when they have nothing to do with each other.

@code vectors.py

Three dimensions written by hand are enough to understand. A real model has hundreds of them, and nobody can say what the 217th one means.

## What to know before you use them

- **The same model on both sides.** Questions and documents must go through the same one. If you change models, you calculate everything again.
- **Language matters.** Check that it's good in the languages of your customers, and from one language to another.
- **There's a maximum length.** Beyond it, the end of the text is ignored, without a word. Hence [[chunking|chunking]].
- **Some models want a prefix**, such as `query:` and `passage:`. Forgetting it ruins the quality.
- **Close doesn't mean true.** "Dogs are allowed" and "Dogs are not allowed" are very close: same subject. The embedding finds the page, it doesn't give the answer.

!trap Codes, references and names have little "meaning". A vector search for `E-4012` will gladly bring back `E-4021`. That's why you also keep the [[hybrid-search|search by words]].

## What else they're for

Finding duplicates, grouping a thousand reviews by theme, spotting a message unlike any other. And it's very cheap: hundreds of times less than a call to a large model.

@links
- [MTEB](https://huggingface.co/spaces/mteb/leaderboard): the leaderboard of embedding models, by language and by task.
- [Sentence Transformers](https://sbert.net): the Python library to run some at home.

? Why do embeddings find "There is no saucepan" for "What can I boil my pasta in?"
- The two sentences share a word | Precisely not.
+ The two texts have a similar meaning, so similar vectors | That's the whole point compared with a search by words.
- The model has read the guide of the flat | It doesn't know the guide, it places each sentence on the same map.

? You move to a better embedding model. What do you have to do?
+ Calculate the vectors of all the documents again | Two models don't use the same map.
- Only those of the new questions | You'd compare positions taken from two different maps.
- Nothing | The results would be absurd.

? "Dogs are allowed" and "Dogs are not allowed": what do their vectors look like?
- Opposite | The meaning is opposite, but the subject is the same.
+ Close | That's why you have to read the page you found before you answer.
- Identical | Very close, but not identical.

# vector-search
title: Vector databases
short: A database that finds the closest vectors very quickly. Often, the one you already have is enough.

You have 200 vectors: compare them all, it's instant. You have ten million: you need an index. A **vector database** arranges the vectors so that it can find the closest ones without looking at all of them.

## Exact or approximate

Comparing with everything gives the exact result. With an index such as **HNSW**, you follow links from neighbour to neighbour and *nearly always* find the right ones, a thousand times faster. You set the compromise: more neighbours explored, more accuracy, less speed. Measure what you lose: compare with the exact search on a hundred questions.

## Which one?

| Situation | A reasonable choice |
|---|---|
| A few thousand texts | An array in memory, `numpy`, or SQLite |
| You already have PostgreSQL | The **pgvector** extension |
| You already have a search engine | Elasticsearch and OpenSearch can do it |
| Tens of millions, or special needs | Qdrant, Weaviate, Milvus, Pinecone… |

The default answer is often pgvector: your vectors live next to your data, with the same backups and the same rights.

```sql
SELECT id, title
FROM pages
WHERE flat_id = 12               -- first, what this person may see
ORDER BY embedding <=> $1        -- then the closest to the question
LIMIT 20;
```

## Filtering, the real subject

The `WHERE` line matters more than the choice of database. If each customer has their own documents, the filter goes **in the query**, with the identity from the session. Searching first and filtering afterwards causes two problems: you may end up with no results, and the day someone forgets the filter, one customer's data goes to another.

Keep next to each vector: the text, the original document, the date, the language and the access rights.

## Keeping the index up to date

A document changes: its old vector is wrong. A document disappears: its vector must go too. Plan this path from the start, with a fingerprint of the text so that you only recalculate what has changed.

!trap "Which vector database?" is the question everybody asks, and the one that changes the result least. Chunking, the search by words and the final sorting matter much more.

@links
- [pgvector](https://github.com/pgvector/pgvector)
- [Qdrant, filters](https://qdrant.tech/documentation/search/filtering/)

? You have 3,000 pages and already run PostgreSQL. What do you choose?
+ pgvector in the existing database | One system to back up, and your access rights apply.
- A dedicated vector database, in a cluster | A lot of work for 3,000 rows.
- No search, everything in the prompt | 3,000 pages won't fit, and the answer would get lost in them.

? Where do you put the filter "only this customer's documents"?
- In the prompt | The model would see other people's documents before ignoring them.
- After the search, on the 20 results | You may keep none of them, and one oversight causes a leak.
+ In the query, with the identity from the session | What isn't allowed is never read.

? What do you lose with an approximate index such as HNSW?
- Half of the results | Well set, it misses very few.
+ A neighbour now and then, in exchange for a lot of speed | Measure it by comparing with the exact search.
- Nothing at all | Nearly nothing, and you need to know how much.

# chunking
title: Cutting up the documents
short: A piece must make sense by itself. Cut at headings and paragraphs, and write down where it comes from.

You don't store a whole book in a single vector: it would mean everything and nothing. You cut it into pieces, or **chunks**. It's the least glamorous step, and the one that spoils the most projects.

Try to find a setting that keeps the three facts together:

@demo chunks

## Too small, too big

- **Too small**: "It is possible until 1 pm." What is? The piece has lost its subject.
- **Too big**: the right passage is drowned, the vector becomes vague, and you pay each time it's read.

A good starting point: 200 to 500 tokens, cut in natural places.

@code chunk.py

```out
'Guide of the flat > Heating\nTurn the valve at the bottom left. It takes 20 minutes.'
'Guide of the flat > Leaving\nLeave before 11 am.'
'Guide of the flat > Leaving\nA late check-out costs 15 euros.'
```

Each piece starts with its address: *Guide of the flat > Leaving*. It's a small thing and it changes a lot: the vector knows what this is about, and so does the model.

## Three improvements worth making

1. **A little overlap**: repeat a sentence or two from one piece to the next, when the text has no headings.
2. **Search small, give big**: search with a small, precise piece, then give the model the whole section around it.
3. **Add the context**: have a small model write one sentence that places each piece, before you calculate its vector. Anthropic calls this *contextual retrieval*, and measured far fewer failed searches.

## Clean before you cut

A PDF with its repeated headers, a table turned to mush, a website menu on every page: no setting makes up for that. Open ten pieces at random and read them. If **you** don't understand them, neither will the model.

!trap Never cut a table in the middle. Rows without their header are numbers without names. Keep it whole, or repeat the header in each piece.

@links
- [Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval): the method and its figures.
- [Evaluating chunking, by Chroma](https://www.trychroma.com/research/evaluating-chunking)

? A piece says: "It is possible until 1 pm." What's the problem?
- It's too long | On the contrary.
+ You can't tell what it's about | Add the heading, or keep the sentence before it.
- The time is missing | It's there. The subject is what's missing.

? What do you do first to judge your chunking?
+ I open ten pieces at random and read them | In five minutes, you see the repeated headers and the broken tables.
- I change vector databases | It will store the same bad pieces.
- I make them as big as possible | The right passage would be drowned.

? "Search small, give big" means…
- take a small model, then a large one | This is about pieces of text.
- give every page to the model | Only the section around the right piece.
+ find with a precise piece, then give the model the section around it | You get both the precision and the context.

# hybrid-search
title: Words and meaning: hybrid search
short: Vectors understand meaning, words find exact names. Together, then sorted by a second model, they're much better.

A guest writes: "error E-4012 on the lock". The search by meaning brings back three pages about locks, none of them about E-4012. The search by words finds it at once. The opposite happens just as often. So you do both.

```flow
person: The question
tool: Search by words -- BM25 | tool: Search by meaning -- vectors
code: Merge the two lists -- 50 candidates
model: Reranking -- a model reads them again and sorts them
model: Answer -- with the best 5
```

## BM25, the search by words

It's the formula behind most search engines. Three ideas: a rare word counts more than a common one; seeing it twice is better, but not twice as good; a long page mustn't win just because it's long. In twenty lines:

@code search.py | class BM25 | if __name__

## Merging

The scores of the two searches can't be compared: one goes from 0 to 1, the other from 0 to 30. So you only look at the **ranks**. First in a list: 1/61 of a point. Second: 1/62. Add them up. That's the `fuse` function, known as *reciprocal rank fusion*.

## Sorting: the reranker

The search is fast but rough. A **reranker** is a slower model that reads the question **and** the passage together, and gives a mark. You hand it 50 candidates and keep the best 5. It's often the improvement that brings the most for a day's work.

## Rewriting the question

"And what about the dog?" can't be searched as it is. Before searching, have it rewritten with the history: "Are dogs allowed in the flat?". For a question with several parts, make several searches.

!job The order that works: first BM25 (an hour's work), measure; then vectors, measure; then reranking, measure. Stop when the gain is no longer worth the complexity. Sometimes, that's after the first step.

@links
- [The original paper on rank fusion](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- [Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval): the gains, measured step by step.

? Which search is best at finding the reference "E-4012"?
+ The search by words | A reference has no meaning, it has a spelling.
- The vector search | It gladly brings back E-4021, which "looks like" it.
- Both are as good | Not for codes and names.

? Search by words and by vectors: why merge the ranks rather than the scores?
- It's faster | The speed is the same.
+ The two scores aren't on the same scale | A rank means the same thing everywhere.
- The scores are secret | You have them, but they can't be compared.

? What does a reranker do?
- It calculates all the vectors again | It doesn't touch the index.
- It writes the answer | That comes afterwards.
+ It reads the question with each candidate again, and sorts them better | Too slow for a million pages, perfect for fifty.

# rag
title: RAG: answering with proof
short: Find the right pages, give them to the model, ask it to answer with them and to quote. Above all: let it say it doesn't know.

**RAG** means *retrieval-augmented generation*: writing that leans on a search. It's the most common way to make a model answer about documents it has never seen.

```flow
person: A question
tool: Search -- the best pages
model: Answer -- with these pages, nothing else
code: Check -- the sources exist
person: An answer -- with its sources
```

## The whole thing, in 40 lines

@code rag.py

Look at the second line of the prompt, the one about the price. It wasn't there at first, and here is what qwen used to answer:

```out
Can I leave at 1 pm? {'sources': ['G1'], 'answered': True, 'answer': 'Yes, you can leave at 1 pm.'}
```

It's true, but the 15 euros are missing, and so is asking the day before. The guest will leave at 1 pm and discover the extra charge. Our test caught it: 0 out of 3 on that question. We added **one sentence**, and the total score went from 6 out of 9 to 9 out of 9. That's what the job is like, day to day.

## The choices that matter

- **Quote.** Each claim comes from a page, with its identifier. And the code checks that this page really was among the ones you gave.
- **The right not to know.** That's what the `answered` field is for. When the answer isn't in the pages, you hand over.
- **Few pages, but good ones.** Five useful passages beat thirty at random.
- **The date.** Two pages contradict each other? Give their dates and tell the model to believe the latest.

## Where it breaks

| Symptom | Most common cause |
|---|---|
| "I don't know", though the page exists | The search didn't find it |
| A half-right answer | The passage was cut in two |
| A wrong answer, with the right page in front of it | Vague instructions, or too many pages |
| An old price | The index isn't up to date |
| An answer about another customer | The filter is missing |

Always look **first at what the search returned**. Most of the time, the model did what it could with the wrong pages.

!trap The pages you find are text written by others. If anyone can add one, anyone can give orders to your agent. Mark them as data, and grant them no rights.

@links
- [The original RAG paper](https://arxiv.org/abs/2005.11401)
- [Citations, Claude docs](https://platform.claude.com/docs/en/build-with-claude/citations)

? The assistant answers "I don't know", though the page exists. Where do you look first?
- The prompt | It can't help if the page never arrived.
+ The list of pages returned by the search | If the right one isn't there, the problem comes before the model.
- The size of the model | A bigger one won't make up the missing page.

? Why check with code the sources the model quotes?
+ The model can quote an identifier it was never given | An invented source is worse than no source.
- To make it shorter | It adds a line, in fact.
- The model can't quote | It can, but it's sometimes wrong.

? What do you do when no page holds the answer?
- Let the model answer from what it knows | It will make up a very believable time.
- Return a page at random | The guest gets less help than from an honest admission.
+ Say so, and pass the question to a person | That's a good answer. Plan for it in your schema.

# agentic-search
title: Letting the agent search
short: Instead of one search before the answer, the agent searches, reads, rephrases and starts again. Slower, but it copes with hard questions.

"Did the guests who had a heating breakdown in January come back?" No page holds the answer. You have to find the breakdowns, then the guests, then their later stays. An ordinary RAG makes *one* search and answers with what it has. An agent makes ten.

## The same thing, with a loop

Give the model a `search(query)` tool and an `open(page)` tool. It searches, reads, understands that a name is missing, and searches again with that name. It's the loop you know, applied to documents. This is **agentic search**, or *agentic RAG*.

| | One search, then the answer | The agent searches |
|---|---|---|
| Simple question | Fast, cheap | Too much for the job |
| Question in several steps | Often fails | Made for it |
| Delay | One to three seconds | Ten seconds to several minutes |
| Cost | Fixed | Variable, needs a ceiling |

## You don't always need vectors

Agents that write code often search with simple commands: list the files, look for a word with `grep`, open the right one. No index to build, nothing out of date. When the first search fails, the agent tries another word, as you would. With millions of documents, or texts where the wording varies, a good search engine becomes essential again.

## Graphs

For questions about *relations* ("which suppliers depend on this factory?"), some people build a graph: things linked to each other. **GraphRAG** is the best-known example. It's powerful, but slow to build and to keep up to date. Start without it, and see whether your questions really need it.

## Helping the agent search well

- A search result holds **a title, a date and an extract**, not the whole page.
- An empty search says what to try: "nothing for *boiler*, try *heating*".
- A limit on searches, and the instruction to **answer with what it has** while saying what is missing.

!job Many products combine the two: a simple search first, and if nothing convincing comes out, the question goes to the agent. Most questions stay fast.

@links
- [A multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)
- [GraphRAG](https://microsoft.github.io/graphrag/)

? Which question calls for agentic search?
- "What time is check-out?" | One page, one search.
- "What's the wifi code?" | Same thing.
+ "Did the guests who had a breakdown come back?" | Each search depends on the result of the previous one.

? Why can an agent that writes code do without a vector index?
+ It looks for a word, has a look, and starts again with another | The files are there, up to date, and it can try several times.
- It already knows the code by heart | It has never seen it.
- Vectors don't work on code | They do, but you can often manage without.

? The agent has made 15 searches and found nothing. What should it do?
- Carry on until it finds something | That may never happen, and each try costs money.
+ Answer with what it has, and say what is missing | A partial, honest answer is useful.
- Give the most likely answer | That's making things up, 15 searches late.

# measure-search
title: Measuring your search
short: Mark the search and the answer separately. Fifty questions with their right pages are enough to know what is improving.

"It looks better." You change the chunking, try three questions, and you're happy. The next day, a colleague tries three others. To get out of this, you need numbers, and **two sets of numbers**: one for the search, one for the answer.

## The set of questions

Fifty lines, by hand, with real questions if you have any:

```json
{"question": "Can we leave at 1 pm?", "pages": ["G1"], "facts": ["1 pm", "15 euros", "the day before"]}
{"question": "Is there a swimming pool?", "pages": [], "facts": []}
```

Keep some questions **with no answer**: that's where you see whether the assistant makes things up.

## Marking the search

- **Recall at k** (*recall@k*): of the right pages, how many are in the first k? It's the most important number. A page that's missing will never be read.
- **Precision at k**: of the first k, how many are right? Too low, and the model drowns.
- **MRR**: is the right page at the top? 1 if it's first, 1/2 if second, 1/3 if third, then take the average.

```py
def recall(found, right, k=5):
    return len(set(found[:k]) & set(right)) / len(right)

def reciprocal_rank(found, right):
    return next((1 / rank for rank, page in enumerate(found, 1) if page in right), 0)
```

These calculations cost nothing and run in a second. So you can try twenty settings in an afternoon.

## Marking the answer

Three questions, preferably with a [[llm-judge|model as a judge]] checked by a person:

1. **Faithful**: is everything it says in the pages?
2. **Complete**: are the expected facts there?
3. **On topic**: does it answer the question that was asked?

## Reading the result

| Search | Answer | What to work on |
|---|---|---|
| Bad | Bad | Chunking, hybrid search, reranking |
| Good | Bad | Instructions, number of pages, model |
| Bad | Good | Beware: the model is answering from memory |

The last line always comes as a surprise. A right answer without the right page is a stroke of luck that won't last.

@links
- [Ragas](https://docs.ragas.io): these measures, ready to use.
- [Evaluating RAG, by Hugging Face](https://huggingface.co/learn/cookbook/en/rag_evaluation)

? The right page is never in the first five. Which number shows it?
+ Recall at 5 | It counts the right pages found in the first five.
- The faithfulness of the answer | It judges the text, not the search.
- Precision | It tells you there's noise, not what is missing.

? The search is good and the answer is bad. What do you work on?
- The chunking | The right pages are already arriving.
+ The instructions, the number of pages given, or the model | The problem comes after the search.
- The vector database | It's doing its job.

? Why keep questions with no answer in the test set?
- To make it bigger | Quantity isn't the point.
- To trick your colleagues | Nearly: it's the assistant you're tricking.
+ To see whether it can say "I don't know" | Without them, an assistant that makes things up would get a very good mark.
