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

## A morning to choose yours
Public rankings measure texts that aren't yours. Do this instead: 50 real questions, the right passage for each, three embedding models. For each question, is the right passage in the first five? A single figure per model, on your texts.

Four details sometimes change more than the choice of the model:

- some want a word in front ("query:", "passage:"). Forgetting it makes the results drop;
- a text longer than the limit is cut, **without warning**;
- shorter vectors take less room, often for a small loss;
- changing models forces you to calculate **everything** again: two models don't speak the same language.

!try For a search, "The flat accepts dogs" and "The flat doesn't accept dogs" are nearly identical. Why, and what do you do?

!answer An embedding mostly captures the **subject**, and both talk about dogs and a flat. The negation weighs little. So don't ask it to decide: the search brings back both passages, and the model answers by reading them. For an important yes or no, keep a real `pets_allowed` field and filter on it.

@links
- [MTEB](https://huggingface.co/spaces/mteb/leaderboard): the leaderboard of embedding models, by language and by task.
- [Sentence Transformers](https://sbert.net): the Python library to run some at home.
- [Embeddings, Gemini docs](https://aistudio.google.com/docs/embeddings): an embedding model behind an API, with its settings.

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

## Tuning an approximate index
An approximate index is fast because it doesn't look at everything. One of the most common, **HNSW**, looks like a road network: motorways between large areas, then roads, then streets. You start on the motorway and get closer.

It mostly has one knob: how many neighbours to explore during the search. Higher, it finds better, and you wait longer. To tune it, take 200 questions, calculate the **true** answer with an exact search, and compare. "The index finds 97% of the true neighbours in 8 ms" is an engineer's sentence.

And below about a hundred thousand vectors, an exact search is often fast enough. No index, no tuning, nothing missed.

!try You filter on "flat B-204", then ask for the ten nearest. The index returns two results, while thirty exist. Why?

!answer The index first looked for the nearest ones **among all** the flats, then removed those that don't fit. Only two were left. Solutions: a database that filters during the search, an index per customer when they are big, or an exact search on the small group already filtered. Thirty rows can be compared in the blink of an eye.

@links
- [pgvector](https://github.com/pgvector/pgvector)
- [Qdrant, filters](https://qdrant.tech/documentation/search/filtering/)
- [Faiss](https://github.com/facebookresearch/faiss): the library from Meta to search millions of vectors fast.
- [Chroma](https://docs.trychroma.com): a vector database that is easy to run on your computer.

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

## Looking at your pieces
Nobody does it, and half the problems hide there. Print thirty pieces at random and read each one **alone**, as if you knew nothing about the document. Does it mean anything?

You'll see pieces that begin with "It is therefore forbidden to…" without saying what. A table cut in two, with figures and no column titles. A page footer repeated a hundred times. A table of contents, champion of every search because it contains all the words.

For each one, a simple remedy: add the title of the section in front, keep a table whole, delete what repeats itself.

!try A 40-page contract has numbered articles that refer to each other ("subject to article 12"). How do you cut it?

!answer One article per piece, whatever the length, with the title of the contract and of the chapter in front. Note the references in a field on the side: `refers_to: [12]`. When you find article 5, you add article 12 to the context. Cutting every 500 tokens would separate the rule from its exception, which is the worst possible mistake with a contract.

@links
- [Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval): the method and its figures.
- [Evaluating chunking, by Chroma](https://www.trychroma.com/research/evaluating-chunking)
- [Text splitters, LangChain docs](https://docs.langchain.com/oss/python/integrations/splitters): ready-made ways of cutting, by type of document.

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

# data-pipeline
title: Feeding the search, and keeping it up to date
short: Read, clean, cut, store, then do it again every night. An assistant that quotes last year's price has a plumbing problem, not a model problem.

The new price has been online since Monday. On Thursday, the assistant still quotes the old one. People change the prompt, then the model. Nothing. The real culprit: nobody ran the indexing again. In a real [[rag|RAG]] project, half the work is here.

## The chain

```flow
data: The sources -- folders, wiki, tickets, database
code: Extract -- clean text, with its headings
code: Cut -- and note where it comes from
model: Compute the vectors
data: The index -- with permissions and date
```

It's called an **ingestion** pipeline, or **ETL** (*extract, transform, load*). The word is old and so is the craft: use what data engineers already know.

## Extracting: the real work

| Source | The trap | The remedy |
|---|---|---|
| PDF | Two columns read as one, tables turned to mush | A tool that understands the page, like Docling |
| Scanned page | No text at all | Character recognition (OCR), and a check of the numbers |
| Wiki, website | Menus and footers repeated everywhere | Keep the main content |
| Emails, tickets | The same conversation quoted five times | Keep the last useful message |
| Spreadsheet | Rows without their header | One sentence per row, or [[ask-a-database|a database]] |

Open twenty results at random and read them. It's the best hour of the project.

## Updating without starting over

Computing the vectors of ten thousand pages every night is a waste when three have changed. Keep a **fingerprint** of each document, and compare.

@code sync_documents.py | def sync | if __name__

```out
first day  {'added': 3, 'changed': 0, 'removed': 0, 'same': 0}
second day {'added': 0, 'changed': 1, 'removed': 1, 'same': 1}
a guest reads ['A late check-out costs 20 euros.']
```

Three things to notice:

- **`removed`**. The most common omission. A document deleted at the source must leave the index, or the assistant will quote it for years.
- **`readers`**. Permissions travel *with* the document. And you filter **before** searching: the salary sheet never reaches the model.
- The same program can run ten times in a row without breaking anything.

## When should it run?

At night, if a day's delay bothers nobody. At each change, if the source can tell you (a *webhook*). At the moment of the question, for what moves all the time: stock or a price doesn't go in an index, you read it with a tool. To chain and watch all this, teams often use Airflow, Dagster or Prefect. A scheduled task is enough to start.

## Watching it like a product

Four figures: how many documents, the age of the oldest, how many failed last night, how many empty pieces. An unreadable file goes into a "look at this" folder, it doesn't block the others. And if 40% of the documents disappear at once, stop and ask: the source is probably down.

!trap Changing the vector model means computing **everything** again: old and new vectors can't be compared. Prepare the new index next to the old one, test it, then switch.

## Keeping the path of each sentence
A customer disputes an answer. You have to be able to go back up: this sentence comes from this piece, from this page, from this **version** of the file, read on this day. Without that thread, each complaint becomes an investigation.

So store with each piece: the address of the source, its version, the date it was read, the version of your cutting program, and **who is allowed to read it**. That last point is often forgotten: a confidential document, once cut up, ends up in everyone's answers.

And when you improve your cutting, build the new index **next to** the old one. Compare them on your questions, switch, keep the old one for a week.

!try Last night, the import read 0 documents, with no error. This morning, the program concluded that all of them had been deleted, and emptied the index. How do you avoid it?

!answer A rule of plain sense before any deletion: if more than 10% of the documents disappear at once, you erase nothing and warn someone. An empty folder is far more often a broken connection than a real clean-up. And mark as deleted instead of deleting: going back then takes a minute.

@links
- [Docling](https://docling-project.github.io/docling/): turns PDFs, Word files and pictures into tidy text. Free software.
- [Unstructured](https://docs.unstructured.io): the same idea, with many connectors.
- [Dagster](https://docs.dagster.io) and [Airflow](https://airflow.apache.org/docs/): chaining, running again, watching.

? The assistant quotes a document deleted six months ago. Where is the bug?
- In the model, which remembers it | It remembers nothing, it read it this morning.
+ In the ingestion, which never deletes | It adds what's new and forgets to remove.
- In the prompt | No instruction can fix an old index.

? Where do you check that Paul is allowed to read a page?
+ In the index, before the search | What isn't found can't leak.
- In the prompt: "don't show the salaries" | It has already read them, and it can be tricked.
- After the answer, by reading it again | Too late, and easy to miss.

? One night, 40% of the documents have vanished from the source. What should the pipeline do?
- Delete everything, it follows the source | Tomorrow the assistant would know nothing.
- Ignore it and say nothing | The problem would last for weeks.
+ Stop and tell someone | A change that big is almost always a failure.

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

## Why merge ranks, not scores
The search by words gives a score like 14.2. The one by meaning, 0.83. Adding them makes no sense: they aren't in the same units. Merging by **rank** gets round the problem: first here, third there.

```py
def fuse(*rankings, k=60):
    scores = {}
    for ranking in rankings:
        for place, item in enumerate(ranking, 1):
            scores[item] = scores.get(item, 0) + 1 / (k + place)
    return sorted(scores, key=scores.get, reverse=True)

print(fuse(["a", "b", "c"], ["c", "a", "d"]))  # ['a', 'c', 'b', 'd']
```

`a` wins: well placed on both sides. The number 60 softens the gap between first and second, so that a single list doesn't decide everything.

!try Your hybrid search is worse than the search by meaning alone. How is that possible?

!answer The search by words may be bringing back noise: a text whose plurals or accents aren't handled, or words that are too common. The merge gives it half of the votes. Measure each one on its own, then repair the weaker, or give it less weight. Adding a method improves nothing by itself.

@links
- [The original paper on rank fusion](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- [Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval): the gains, measured step by step.
- [Hybrid search, Elastic](https://www.elastic.co/docs/solutions/search/hybrid-search): the same recipe in a very common search engine.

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

## When the answer is wrong, where do you look?
Follow the question like a parcel, and stop at the first place where it breaks:

1. **Is the answer in the documents?** If not, no setting will help.
2. **Is it in a readable piece?** Look at the cutting.
3. **Is that piece found?** Look at the search.
4. **Is it in the context, and well placed?** Look at the sorting and the number.
5. **Did the model use it?** Only then, look at the prompt.

Most people start with step 5, because it's the easiest to change. Count your failures per step over thirty questions: you'll know where to spend your week.

!try The question is "Can we arrive at midnight?". The guide says "Arrival from 3 pm to 10 pm". The agent answers "I couldn't find it". Which step?

!answer First check step 3: "midnight" and "3 pm to 10 pm" don't necessarily look alike to the search. If the piece is found, it's step 5: the instruction "only answer if it's written" is taken too literally. Be more precise: "you may deduce what follows directly from the text". Then check again that it doesn't invent elsewhere.

@links
- [The original RAG paper](https://arxiv.org/abs/2005.11401)
- [Citations, Claude docs](https://platform.claude.com/docs/en/build-with-claude/citations)
- [Advanced RAG, Hugging Face](https://huggingface.co/learn/cookbook/en/advanced_rag): a complete RAG in Python, step by step.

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

## Knowing when to stop searching
An agent that searches has two opposite faults. It stops at the first page, which was wrong. Or it keeps searching when it already has the answer.

Have it keep a small notebook during the search: what I have to find, what I've found and **where**, what is missing, what contradicts itself. At each turn, the question becomes simple: is the missing box worth one more search?

For important facts, ask for two **independent** sources. Careful: ten articles that copy the same press release count as a single source. Going back to the origin, the study, the law, the official announcement, is better than piling up.

!try Two serious sources contradict each other on a figure. What should the agent do?

!answer Not the average, and no silent choice. First see whether they talk about the same thing: same year, same country, same definition? That's the most common explanation. Otherwise give both, with their date and origin, and say which one seems closest to the first source. "I can't settle it" is a real answer.

@links
- [A multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system)
- [GraphRAG](https://microsoft.github.io/graphrag/)
- [Self-RAG](https://arxiv.org/abs/2310.11511): a model that decides for itself whether to search.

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

# ask-a-database
title: Asking a database in plain English
short: The model writes SQL easily. The danger isn't the error on the screen, it's the query that works and gives a wrong figure.

"How much money are we still waiting for?" No document holds the answer. It's in a table, and it has to be added up. For figures, you don't look for a passage: you ask the database. That's **text-to-SQL**.

## The set-up

```flow
person: A question
model: Writes a query -- with the schema in front of it
code: Runs it -- read-only, with limits
model: Corrects it -- if the database returns an error
person: The figure, and the query to check it
```

@code ask_database.py | def run | if __name__

Look where the protections are: in the **database**. Even if someone tricks the model, `DELETE` answers `not authorized`. In production, add a read-only account and a copy of the database, so you don't slow down the real one.

## The wrong figure

We asked a small model the question, with the table as it was: a price, and a `paid` column holding 0 or 1. Here is one of its tries:

```sql
SELECT flat, SUM(price - paid) AS remaining_amount
FROM bookings GROUP BY flat;
```

It subtracted 1 from the price. The query is valid, the database says nothing, and the studio shows 449 euros to receive instead of 180. Nobody will notice.

Explaining the column better wasn't enough. What helped was a **view**: the same table, with names that leave no doubt.

```sql
CREATE VIEW stays AS SELECT id, flat, guest, arrives,
  price * paid AS money_received,
  price * (1 - paid) AS money_missing
FROM bookings;
```

Out of five questions, this small model got **one** right with the table, and **three** with the view. A large model does better, but the lesson stands: first improve what it reads. Companies call this a **semantic layer**: a place where "revenue" has one definition, and only one.

## With two hundred tables

- **Show it little.** First find the five useful tables, then give their schema.
- **Give examples**: ten questions with their correct query. Nothing helps more.
- **Explain the values**: "`status` is `C` for confirmed, `X` for cancelled".
- **One tool per frequent question.** `revenue_by_month(year)` is always right. Keep free SQL for the rest.

## Being honest about the answer

Show the query, or a sentence that sums it up: "I added up the unpaid stays, without the cancelled ones." That's often when the person says "oh no, count those too".

!trap Your test shouldn't compare queries, because two different ones can both be right. It compares the **results**, on a small database whose answers you know by heart.

## A dictionary for the words of the house
"How many active customers this month?" Does active mean signed in? Who paid? And when does the month begin? In a company, three people give three figures, and each is right by their own definition.

Write these definitions **only once**, with the people concerned, as views in the database: `active_customers`, `monthly_revenue`. The agent reads the views, not the raw tables. It's called a **semantic layer**.

The benefit goes beyond AI: dashboards and people finally use the same definition. And you can test: the view is fixed SQL, reviewed once and for all.

!try The agent answers "€1,284 of revenue in March". What should it add so that people can trust it?

!answer The definition used ("paid bookings, without refunds"), the exact period, the time the data was read, and the query, folded but visible. With that, an accountant spots in ten seconds that taxes are included. Without it, they have to take your word for it, and they'd be right not to.

@links
- [Authorization in SQLite](https://www.sqlite.org/c3ref/set_authorizer.html): refusing an action in the database itself.
- [Row security, PostgreSQL](https://www.postgresql.org/docs/current/ddl-rowsecurity.html): everyone sees only their own rows.
- [BIRD](https://bird-bench.github.io): a well-known text-to-SQL benchmark, to see where models stand.

? A query runs without an error. What do you know?
- That the figure is right | It can subtract 1 from the price and still be valid.
+ That the syntax is right, nothing more | You check the meaning with cases whose answer you know.
- That the model understood the question | It may have understood something else.

? The model often gets a badly named column wrong. The best remedy?
+ A view with clear names | You correct what it reads, for every question at once.
- "Be very careful" in the prompt | It's already doing its best with what it reads.
- More tries until it passes | A wrong answer passes the first time.

? Where do you put the ban on deleting?
- In the prompt | A trapped text can get around it.
- In a message to the team | The model doesn't read your messages.
+ In the permissions of the database | It refuses, whatever the model asks for.

# knowledge-graphs
title: Following links: graphs
short: Some answers aren't in any passage: they are in the relations between several. That's what a graph is for, and it costs enough to think twice.

"The lift at number 12 is broken. Who should we tell?" One page is about the lift. Another says that the loft is at number 12. A third, that Nora is staying in the loft. None of them holds the answer. You have to **follow the links**, one by one.

## Dots and arrows

A **knowledge graph** stores things and how they relate:

```flow
data: The lift
data: The building at number 12 -- it uses it
data: The loft -- it's in the building
person: Nora and Mia -- they are staying there
```

Searching by meaning finds what *looks like* the question. A graph finds what is *connected* to it. Nora looks nothing like a lift.

## Start without a special database

A table with three columns and a query that calls itself already do the job:

```sql
WITH RECURSIVE touched(name, steps) AS (
  SELECT 'lift', 0
  UNION
  SELECT links.a, steps + 1 FROM links JOIN touched ON links.b = touched.name
  WHERE steps < 4
)
SELECT name, steps FROM touched;
```

```out
lift 0 · building 12 1 · Loft 2 · Mia 3 · Nora 3
```

A graph database such as **Neo4j** becomes useful with millions of links, or questions that take six steps. Its language is called Cypher, and a model writes it the way it writes SQL, with the [[ask-a-database|same traps]].

## What about GraphRAG?

It's a method published by Microsoft. A model reads all your documents, picks out the people, the places and their links, groups what belongs together, then writes a summary of each group. You can then answer two sorts of questions:

- **local** ones: "What do we know about this supplier?" You start from it and look around.
- **global** ones: "What are the main themes of these thousand reports?" You read the summaries of the groups. Plain RAG fails here, because no passage talks about the whole.

## The price

| | Plain RAG | Graph |
|---|---|---|
| Preparing | One vector per piece | A model reads everything, sometimes several times |
| Updating | Easy | Tricky: one name changes, ten links move |
| Getting it wrong | A bad passage | "Mr Martin" and "Paul Martin": one person or two? |

The last box, knowing whether two names mean the same thing, is the real work. It doesn't go away because a model does it.

## How to decide

Take thirty real questions. Count the ones that need two or more documents to be connected. Fewer than five? Stay with RAG, with a [[agentic-search|search in several steps]]: the agent will follow the links itself. Many, and the links are already in a database (customers, contracts, parts)? Use **those links**: they are correct.

!job "Why not a graph?" is a common question. A good answer starts with the number of questions that need one.

## Agreeing on names
In your documents, there is "N. Martin", "Nora Martin", "Mrs Martin" and "Nora". One person, or three? Until that is settled, your graph is wrong: the links start from different points.

This work is called **entity resolution**. In order: first compare what truly identifies someone, an email, a number; then bring similar names together; then ask a model, with the context; and have a person decide the doubtful cases.

Always keep a trace of **why** two points were joined. A wrong merge is worse than a duplicate: it gives someone another person's history, and you have to be able to undo it.

!try Two customers are called "Paul Durand", in Lille. Different emails, same phone. One person or two?

!answer You can't know, and that's the right answer. It may be one person with two emails, or a father and his son on the same line. Don't merge: add a link "perhaps the same person", with the reason. The agent can then ask, instead of reading the father's bill to the son.

@links
- [GraphRAG](https://microsoft.github.io/graphrag/): the method, the code and its search modes.
- [Neo4j](https://neo4j.com/docs/): the best-known graph database.
- [Graphiti](https://help.getzep.com/graphiti/getting-started/welcome): a graph that remembers *when* something was true, for the memory of an agent.

? "Which customers are affected by this supplier's failure?" Why does plain RAG struggle?
- The question is too long | Its length changes nothing.
+ The answer is spread over several connected pages | None of them looks like the question by itself.
- It needs a larger model | A large model only reads what was found.

? Your contracts are already linked to customers in a database. Where do the links of your graph come from?
- From a model that reads all the PDFs again | Expensive, and it will sometimes be wrong.
- From searching by meaning | That gives resemblances, not links.
+ From the database, which already knows them | They are exact and up to date.

? Two questions out of thirty need documents to be connected. What do you do?
+ You keep RAG and let the agent search several times | Far less work for two questions.
- You build a full graph | A big project for 7% of the cases.
- You ignore those two questions | The agent can often answer them in two searches.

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

## Making the set of questions in an afternoon
No real questions? Start like this: take 50 pieces at random, and ask a model to write, for each one, a question whose answer is in it. Read them all. Throw away those that copy the words of the text: they're too easy, and nobody talks like that.

Then add by hand what a model never thinks of writing: spelling mistakes, questions of three words, two requests in one, and ten questions with **no answer** in your documents. Those last ones measure whether the agent knows how to keep quiet.

As soon as real people use it, replace these questions little by little with theirs.

!try The right passage is found 92 times out of 100 in the first five, but only 55 times in first place. Is it serious?

!answer It depends on what follows. If you give five passages to the model, 92% is what counts, and the rest is only a little noise. If you show a single result to a person, it's bad. The right answer: add a reranking step, which puts the five back in order. That's exactly its job, and the gain can be measured at once.

@links
- [Ragas](https://docs.ragas.io): these measures, ready to use.
- [Evaluating RAG, by Hugging Face](https://huggingface.co/learn/cookbook/en/rag_evaluation)
- [Evaluation measures, Wikipedia](https://en.wikipedia.org/wiki/Evaluation_measures_%28information_retrieval%29): all the measures of a search, with their formulas.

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
