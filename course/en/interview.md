# basics
title: The basics

? Explain what an agent is, as if I weren't in the field. | junior | what-is-an-agent
- A model, tools and a loop
- It chooses the next action from what it has just observed
- It stops when it's done, or when a limit is reached
- An everyday example
= It's a program that uses a language model to decide what to do next. You give it a goal and tools, such as reading a calendar and sending a message. It chooses a tool, looks at the result, and starts again until it's done. A vending machine follows a fixed path. An agent is more like an intern: it adapts, so you have to decide what it's allowed to do.
! An answer that only names frameworks.

? When would you NOT use an agent? | junior | agent-or-not
- When the steps are known in advance
- When a mistake is expensive and goes unnoticed
- When the answer is needed in a few milliseconds
- A workflow or plain code as the alternative
= If I can draw every step, I write code, with a call to the model where some text has to be understood. An agent is worth it when the path depends on what you find along the way. To work out a tax or send a reminder every Monday, it would be slower, more expensive and less reliable.
! Wanting an agent everywhere.

? What happens between your message and a model's answer? | junior | next-token
- The text is cut into tokens
- The model works out probabilities for the next token
- One token is chosen, added, and it starts again
- It doesn't look things up in a database of facts
= The text is cut into tokens. For each possible continuation, the model works out how likely it is; one is chosen, added, and it starts again. It doesn't consult a database of facts, it continues a text. That's why it can be wrong with great confidence.
! "It understands the question and looks up the answer."

? Why does a model make things up, and what do you do about it? | mid | next-token
- It's trained to produce a plausible continuation, and to answer
- Give it the sources, and the right to say "I don't know"
- Check in the code whatever can be checked
- Measure, with questions that have no answer
= A plausible continuation isn't necessarily true, and it's rarely rewarded for saying it doesn't know. I give it the useful document, ask it to quote the sentence, clearly allow "I don't know", and check in the code that the quotation exists. And my tests hold questions with no answer: that's where it shows.
! Thinking that temperature zero solves the problem.

? What is temperature for? | junior | next-token
- It sets how much the choice of the next token varies
- Low: more regular. High: more varied
- Low means neither "true" nor always identical
- Some recent models no longer let you set it
= It makes the draw more or less varied. To extract a date, I set it low. To find ten titles, higher. But a low temperature gives a regular mistake if the model is wrong: it doesn't make it any more correct.
! "At zero, it's never wrong."

? The API keeps nothing between two calls. What does that change for you? | junior | messages
- I send the whole conversation back at each call
- So memory is my job
- The price climbs with the length
- I can change what the model will see
= My program holds the history and sends it each time. So a long conversation costs more and more, and it's up to me to summarise or cut. The advantage is that I decide exactly what the model sees.
! Believing that the model remembers yesterday.

? How do you choose a model? | mid | choose-a-model
- Constraints first: data, language, delay, budget
- Two or three candidates on my own cases
- Compare success, cost per solved task and duration
- Be able to change easily
= I start with what rules models out: where the data goes, what delay, what budget. Then I run three candidates on my twenty or thirty cases, several times. I look at the cost per solved task, not the price per token, because a small model that starts again three times isn't cheaper. I keep a single place in the code where the model is named.
! "The first in the ranking."

? Does an open model fit on your machine? How do you know? | mid | run-an-open-model
- The weights: number of parameters × bits, divided by 8
- The memory of each conversation, which grows with the tokens
- Quantization, and its effect measured on your own tests
- The real price against an API: the card runs at night too
= I count two things. The weights: seven billion parameters in 4 bits is about 3.6 GB. Then what the model keeps of each conversation: roughly 1 GB for eight thousand tokens with a model of that size. With twenty people at once, they are what fills the card. Then I compare the compressed version with the original on my own cases, and I work out the price per month, including the hours when the card is idle.
! Only mentioning the size of the model's file.

? When do you fine-tune, and how do you prove it was worth it? | senior | fine-tuning
- After the prompt, the examples and document search
- For a format, a tone or a narrow task, not for facts
- A few hundred clean examples, with a share set aside
- Compare with the same model, well prompted, and do the sum again with each new model
= I do it when a good prompt with examples hits a ceiling, on a narrow, repeated task: always the same format, always the same sorting. I start with LoRA and a few hundred examples that someone has read, and I keep a share that training never sees. The proof is the comparison with the starting model, prompted as well as possible, on those cases. And I count the upkeep: with each new model, you start again.
! Wanting to train a model so that it knows the company's documents.

# tools
title: Tools and outputs

? What exactly happens when a model "calls a tool"? | junior | tool-calling
- It writes a name and arguments, nothing else
- My program checks and runs it
- The result goes back into the conversation
- The model carries on with it
= It runs nothing. It returns a structured request: the name of a tool and some arguments. My code checks, runs or refuses, then sends the result back with the same identifier. That's reassuring, because every rule can live in that one place.
! Believing that the model runs the code itself.

? Give me a good tool and a bad one. | mid | tool-design
- A clear name and a description that says when to use it
- Few arguments, with types and closed values
- A short and useful result
- Designed for the task, not copied from the API
= Bad: `api_call(endpoint, payload)`. The model has to guess the whole API. Good: `move_booking(number, new_date)`, with a description that says to check availability first, a date in a fixed format, and a result like "moved to 14 June, the guest has been told". Then I look in the traces at where it goes wrong, and correct the description.
! One tool per API route, sixty in all.

? A tool fails. What do you return to the model? | mid | tool-results
- A clear message: what, why, what to do
- Tell "nothing found" from "out of order"
- Retry in the code for passing errors
- A limit on the tries
= Never a raw Python trace, nor an empty string. I write for example: "No booking with this number. Numbers look like B-204. Ask the guest for it." I retry network cuts in the code, without bothering the model. And "zero results" mustn't look like "service down", or it draws the wrong conclusion.
! Catching everything and returning "error".

? The agent paid an invoice twice. How did it happen, and how do you prevent it? | mid | resume-and-replay
- A time-out, then a new try
- The bank had already paid
- An idempotency key sent with the request
- Check the state before starting again
= The classic case: the bank pays, the answer gets lost, we try again. I generate a unique key for *this invoice*, not for this try, and send it every time. The bank recognises the key and doesn't pay twice. If the service doesn't accept a key, I read the state before starting again.
! "I tell it in the prompt to pay only once."

? How do you get reliable JSON? | junior | structured-outputs
- The structured output of the API, with a schema
- Still validate in the code
- The format can be right and the value wrong
- Allow for "unknown"
= I give the API a schema, which guarantees the shape. Then I validate the meaning: is the date in the future, does the total equal the sum? And I allow a field to be empty. Without that, the model makes up a value to fill the box.
! A regular expression on free text.

? What is MCP for? And when don't you use it? | mid | why-mcp
- A common socket between applications and tools
- Host, client, server
- Pointless for a tool inside a single program
- An outside server is code and text to check
= MCP saves rewriting the same connection for each application: one server, and every compatible host uses it. If my tool serves a single agent in the same program, a function is enough. And I treat a server found online as a dependency: I pin the version and read its descriptions.
! "You need MCP to use tools."

? Your agent has sixty tools and chooses badly. What do you do? | senior | too-many-tools
- Measure which ones are used, and remove some
- Merge the ones that look alike
- Give different tools for different tasks
- A tool search if you really need them all
= I look at the traces: often, ten tools do 95% of the work. I remove or merge the rest, then run my tests again. If all sixty are useful, I only show a few and add a search tool that loads the others on demand. I always keep the ones that protect in view, such as "ask a person".
! Taking a bigger model without looking at anything.

# context
title: Context and search

? What is *context engineering*? | mid | context-engineering
- Choosing what the model sees at each step
- More text isn't always better
- Write, select, summarise, isolate
- An example you lived through
= The prompt is only part of what the model reads. There are also the tools, the history, the documents, the results. The job is to give it, at each step, just what it needs. For example, instead of returning a file of 3,000 lines, I return the twenty lines around the match, with the path to read the rest.
! "It's the new name for the prompt."

? The window is full in the middle of a long job. What do you do? | mid | compaction
- Clear old tool results
- Summarise while keeping decisions, paths and what's left
- Notes in a file
- A subagent for the big reads
= First what costs nothing: removing old tool results, which can be read again. Then a summary that keeps the goal, the decisions, the files touched and what comes next. And for a really long job, the state lives in a file from the start: the window can vanish, the work remains.
! "I take a model with a larger window."

? How does the prompt cache work, and how do you break it? | senior | prompt-caching
- An identical beginning isn't worked out again
- It must be exactly the same, from the first character
- A date or an order of tools that changes breaks it
- Stable things first, changing things last
= The provider keeps the work done on the beginning of the text. As long as that beginning is identical to the character, it's read again much faster and cheaper. The classic mistake is putting the exact time in the first line of the system prompt: nothing matches any more. I put tools and instructions first, always in the same order, and what changes at the end.
! Not knowing that order matters.

? Describe RAG, from the document to the answer. | junior | rag
- Cut up, turn into vectors, store
- Find the passages close to the question
- Give these passages to the model, with the question
- Cite the source, and be able to say "I can't find it"
= Beforehand: I cut the documents into passages that make sense on their own, work out their vectors and store them with their source. When the question comes: I look for the best passages, give them to the model, and ask it to answer only with them, with citations. If there's nothing useful, it must say so.
! Forgetting the citation and the case with no answer.

? RAG gives bad answers. How do you find the cause? | senior | measure-search
- Separate the search from the writing
- Is the right passage in the results?
- If so, it's the answer. If not, chunking or search
- Questions with the expected passage
= I cut the problem in two. For thirty questions, I note which passage holds the answer. If it isn't in the results, there's no point touching the prompt: I look at the chunking, exact words, reranking. If it is there and the answer is wrong, it's the writing. Most of the time, the surprise is on the search side.
! Changing the prompt first.

? When do you add keyword search to vector search? | mid | hybrid-search
- Names, codes and references
- Vectors find meaning, words find what's exact
- Merge the two lists, for example with RRF
- Rerank afterwards if needed
= As soon as there are exact things to find: "B-204", a surname, an error message. Vectors bring "dog" close to "pet", but mix up two numbers. I run both, merge the rankings with RRF, and add a reranker if my measurements justify it.
! Believing that vectors do it all.

? What do you put in an agent's long-term memory? | mid | keeping-memory
- Few things: preferences, stable facts, decisions
- With a date and an origin
- A way to correct and erase
- Never what a stranger wrote, unless it's checked
= Facts that will be useful next time, short, dated, with their source: "prefers mornings, said on 3 May". I replace instead of piling up, the person can see and erase, and nothing comes from an outside document without a check. Otherwise, a false rule slipped in today would still be there in six months.
! "I store the whole conversation."

? RAG, a million-token window, or fine-tuning? | senior | prompt-or-train
- Few documents: put everything in, with a cache
- Many, or changing ones: search
- Fine-tuning changes a behaviour, it's a poor way to bring facts
- Measure the options
= If everything fits in the window and rarely changes, I put it all in, with a cache: it's simple. If there are many documents, if they change often or depend on the person's rights, I search. Fine-tuning comes last, for a style or format that a prompt can't reach, not for learning facts.
! Suggesting fine-tuning to "learn our documents".

? The assistant quotes a document deleted six months ago. What happened? | mid | data-pipeline
- The ingestion adds, but never deletes
- Compare the index with the source, with a fingerprint per document
- Remove the pieces, the vectors and the caches too
- An alert on the age and the number of documents
= The model isn't to blame: the document is still in the index. The pipeline adds what's new and doesn't remove what has gone. I keep a fingerprint of each document, and at each run I compare: new, changed, deleted. I remove the pieces, the vectors and whatever is cached. And I watch the age of the oldest document, so that I see it before the customers do.
! Adding "don't use old documents" to the prompt.

? A director wants to ask the database questions in plain English. How do you do it? | senior | ask-a-database
- A read-only account, with limits on time and rows
- Views with clear names, and sample queries
- The risk: a valid query that gives a wrong figure
- A set of questions whose answers are known, and the query shown on the screen
= A model knows how to write SQL. The danger is the valid query that gives a wrong figure, because nobody will see it. So I show it views with names that leave no doubt, about ten examples, and a ready-made tool for the most frequent questions. Access is read-only, in the database and not in the prompt. I test on questions whose answers we know, and I always show how the figure was worked out.
! Believing that if the query runs, the answer is right.

# architecture
title: Architecture

? Which patterns do you know between a single call and an agent? | mid | workflow-patterns
- Chain, route, run in parallel
- A lead and workers, write then criticise
- An example for at least two
- Start simple
= Chaining, when the steps are fixed. Routing, when there are several kinds of requests. Parallel calls, to split or to vote. A lead and workers, when the split isn't known. And write then criticise, when you can say what's wrong. For customer support, I'd start with routing: half of the requests don't need an agent.
! Naming them without saying when to use them.

? One agent, or several? | senior | multi-agent
- A single one by default
- Split to isolate context, run in parallel or separate rights
- The price in tokens and in debugging
- Several readers, a single writer
= One, for as long as it holds. I add another for a real reason: a big search that would fill the window, work that's truly parallel, or different rights. I know it costs several times more tokens and that failures are harder to follow. And I keep a single agent that writes, or they make contradictory decisions.
! A team of six roles copied from an org chart.

? How do you keep an agent from going round in circles? | junior | loop-limits
- A maximum number of steps, a budget, a time limit
- Spot the same call repeated
- An error message that helps it change its mind
- A clean ending: say where things stand
= Three ceilings in the code: steps, money, time. I also spot the same tool called twice with the same arguments, and tell it to try something else. When the limit falls, it doesn't crash: it sums up what's done and hands over to a person. Often the real cause is an ambiguous tool message.
! "I tell it not to loop."

? How do you make an agent work for six hours? | senior | long-tasks
- The state in files, not in the window
- A task list, each with its own check
- One task per session, committed to Git
- A sandbox and a budget
= A first session writes the task list, each with a command that says whether it passed. Then each session starts with a fresh context, reads the notes, does one task, tests it, commits it. If it crashes, we lose a task, not the night. All of it in a sandbox, with a budget and an alert if it stops giving signs of life.
! One giant conversation.

? What do you put in the code rather than in the prompt? | mid | what-is-a-harness
- Everything that must be true every time
- Rights, ceilings, formats
- The final checks
- To the model: what calls for judgement
= If a rule can't stand a single exception, it goes in the code: a refund ceiling, the identity of the person, the tests before saying "done". The prompt is for tone, priorities, ambiguous cases. A prompt asks, the code guarantees.
! A long list of "NEVER" in capitals.

? Why did you choose this framework? What if you did without? | mid | frameworks
- What it saves you from writing, on a real project
- What it cost
- Being able to write the loop without it
- Keeping your tools and tests independent
= I took LangGraph because we had to wait for a person's approval for days and start again at the same place. Saved state was something I didn't want to write. In exchange, it took me time to see the exact messages sent to the model. For a simpler agent, I write the loop: it's twenty lines.
! "It's the best known."

? Where do you put the person in the loop? | mid | human-in-the-loop
- According to what can be undone and what leaves the house
- Ceilings rather than approving everything
- A request that says what, for whom, how much, why
- Waiting with nothing running
= I look at two things: can it be undone, and does it go outside? Reading and preparing are free. Refunding less than €20, free too. Beyond that, a clear request, which can be accepted, changed or refused with a reason. With too many requests, people click "yes" without reading, so I try to have few.
! Approving everything, or nothing.

? Your agent now has to answer the phone. What changes? | senior | voice-agents
- The delay: about one second before the first word
- Knowing when the person has finished, and going quiet when they cut in
- Short sentences, and reading back numbers and names
- Handing over to a person, and saying that it's an AI
= Time becomes the main constraint. I cut the second into parts: silence, transcription, first word of the model, voice. The agent starts speaking at the first sentence, and says "let me look" when a tool is slow. It must go quiet as soon as someone cuts in, and remember only what was heard. It reads back dates and names, it says that it's an AI, and it hands over with a summary.
! Plugging a voice into the website's agent and changing nothing else.

# evals
title: Measuring

? How do you know your agent works? | junior | first-eval
- A list of cases taken from real problems
- One check per case, run several times
- Cases where it must not act
- A figure, followed over time
= I have about fifty cases: ordinary requests, twisted ones, and cases where it must hold back. Each is run three times, with an automatic check. At each change, I run them again and compare. In production, I also mark a sample of real conversations. I can say "84%, over 150 trials", and above all what fails.
! "I tried it, it works well."

? Do you mark the result or the path? | mid | graders
- The result first: the real state
- The path if a step is compulsory or forbidden
- Avoid demanding an exact series of calls
- The path mostly helps to understand
= The result: did the booking move, and nothing else? An agent can find a path I hadn't thought of, and I don't want to punish it. I add checks on the path for what's compulsory, such as checking the payment before giving the code, and for the number of steps.
! Comparing with a perfect series of calls.

? How do you trust a model as a judge? | senior | llm-judge
- One question, pass or fail, with definitions
- Compare with human marks
- Look at good and bad answers separately
- Its biases: order, length, style
= I mark about fifty answers myself, then compare. Not a single percentage: how many bad answers does it catch, and how many good ones does it refuse? If 95% of the answers are good, a judge that always says "yes" would look excellent. I correct its definition, check again on other examples, and start over when I change its model.
! "I ask it for a mark out of 10."

? You go from 74 to 81% success. Is that progress? | senior | luck-or-progress
- It depends on the number of trials
- Give a range
- Compare case by case, on the same cases
- Run again before concluding
= With 50 cases, the range is over twenty points wide, so it may be chance. I look case by case: if eight cases go from fail to pass and only one goes the other way, I believe it more. Otherwise, I run it again with more trials before announcing it.
! Celebrating right away.

? Your agent is bad and you have a week. Where do you start? | mid | error-analysis
- Read about fifty traces
- Write down the first mistake in each
- Sort into families, count
- Repair the biggest, make it a test
= On Monday, I read fifty traces and write down for each one the first thing that went wrong. On Tuesday, I sort them into families and count. Often one or two families make half of the failures, and the cause is silly: a tool message, a missing date. I repair that one, turn it into test cases, and measure.
! Trying five prompts at random.

? How do you test a ten-message conversation? | mid | conversations
- A simulated customer, with a character and a hidden goal
- Mark the final state and the promises made
- Compare what it says it did with the tools called
- Complete with real conversations
= Another model plays the customer: in a hurry, wanting a free check-out at 3 pm. I look at the final state, and check that the agent promised nothing impossible. One check I like: each "it's done" in the conversation must match a tool that was really called. Simulated customers are too nice, so I add real chats, with the personal data masked.
! Testing only the first answer.

? A provider announces 10 more points on a benchmark. Do you switch? | mid | benchmarks
- Same harness? How many trials? What price?
- Possible contamination
- My own cases decide
- Test the cost and the duration too
= It makes me want to test it, not to switch. The gap sometimes comes from the harness, or from the best of several tries. I run my own cases, several times, and compare success, cost and duration. I also check whether my prompt holds crutches for the old model.
! Following the ranking.

? Where do your test cases come from? | mid | test-data
- Real exchanges, masked, and every known failure
- People who do the work, then made-up cases for the gaps
- Two people mark separately, and you measure how much they agree
- A second set, rarely opened
= First, real exchanges, with personal data masked, plus one case for each failure. Then I ask the people who do the work what makes them sigh. For what is rare, I cross some lists, who is talking, about what, how hard it is, and a model writes the cases, which I read. Two people mark twenty of them without talking: if they disagree, my rule is too vague. And I keep one set apart, to know whether I'm really getting better.
! A hundred cases written by a model, which nobody has read.

# security
title: Security

? What is a prompt injection? How do you fix it? | junior | prompt-injection
- A text the agent reads contains an order
- Direct or indirect
- Nobody knows how to prevent it for certain
- You limit what the agent can do
= The model doesn't really separate my instructions from the text it reads. So a mail can give it an order. Instructions and a detector help, but they aren't enough. I build on the assumption that it will happen: few rights, checks in the code, a person before anything serious.
! "I add a sentence to the prompt."

? What is the lethal trifecta? | mid | lethal-trifecta
- Private data, texts from strangers, a way out
- All three together allow a leak
- Take one away, or put a person in
- The way out can be an image or a link
= An agent that reads private data, also reads texts from strangers, and can send something outside: a stranger can then make it send my data. Even an image is enough, because its address can carry the secret. I remove one of the three, or split it into two agents. And I count again with each new tool.
! Only thinking of sending mail.

? Your internal agent can read every file. What's the problem? | senior | agent-identity
- An employee can read through it what they aren't allowed to see
- Filter with the person's rights
- The identity comes from the login, not from the model
- Short, limited tokens, and a record
= It's the confused deputy problem. An intern asks for the director's salary, the agent is allowed to read it, it answers. So the agent must act with the rights of the person asking, and the database does the filtering. The identity is taken from the session, never from an argument the model fills in.
! "I tell it not to talk about salaries."

? The agent has to run code. How? | mid | sandbox
- An isolated, disposable environment
- Limited files, network closed by default
- No secrets inside
- Limits on time and memory
= In a container or a micro virtual machine, new for each task. It sees a single folder, the network is closed except for a short list, and there's no key inside: a relay outside adds it. Files and network go together. If the network stays open, whatever it reads can leave.
! `exec()` in the main program.

? What do you do with personal data? | mid | private-data
- Send as little as possible
- Mask before the call and before the traces
- Know where it goes and for how long
- Be able to erase it all, copies included
= The first question is: does it need it? Often "identity checked" is enough. Otherwise, I replace it with labels before the call and put the real values back at the end. Masking always misses something, so I also limit how long things are kept. And when a person asks for erasure, I think of traces, vectors and test sets.
! Forgetting that traces are a copy.

? Where do you put guardrails? | mid | guardrails
- Input, tools, output
- Tools above all
- Code first, a model second
- Measure wrongful blocks too
= Mostly in front of the tools, because that's where a text becomes an action. The ceiling, the right over the booking: code, exact and instant. At the input: size, rate and topics. At the output: private data and links. I test with attacks and with honest requests that look like them.
! One big filter at the input.

? How would you attack your own agent? | senior | red-team
- Start from the damage you fear
- Hidden injections, split requests, false identity
- Count the success rate of the attacks
- Turn them into permanent tests
= First I list the worst consequences: giving the code to a stranger, refunding too much. Then I look for every path: an order in a PDF, a request split into five, "I'm the owner". Each attack is run twenty times, I note the rate, and the ones that get through become tests before each release.
! "I ask it whether it's safe."

? Before you build an agent, which questions do you ask about the law? | mid | law-and-ethics
- Which personal data, why, for how long, where
- Does the agent decide something that matters for someone
- Do people know they're talking to an AI, and how to reach someone
- A written page, and a lawyer at the start rather than at the end
= Four questions. Which personal data does it read, and can we do without? Does it decide something that matters, such as a job, a loan or a treatment? If so, the AI Act probably puts it at high risk, and the project changes. Do people know it's an AI, and can they reach someone? And who is responsible for it? I write the answers on one page and show it to a lawyer before I code.
! "The model provider takes care of that."

? Your agent can buy things for the customer. How do you avoid the worst? | senior | agents-that-pay
- A precise permission: what, how much, from whom, until when
- The check in the code, never in the prompt
- An idempotency key, and a limit per purchase and per day
- A confirmation that shows the amount, the seller and what can't be refunded
= The model suggests, the code decides. The customer gives a precise permission, and the code compares the amount, the seller and the date before paying. There is a limit per purchase and one per day, and an idempotency key so that we never pay twice. The agent sees no card number. Above a threshold, the person confirms, seeing the amount and what can't be refunded. And every evening, we compare our traces with what was really charged.
! "I tell it in the prompt not to spend more than 60 euros."

# production
title: In production

? A customer complains about an answer from Tuesday. What do you do? | junior | traces
- Find the trace with the conversation number
- Read the steps in order until the first mistake
- Repair the cause
- Add the case to the test set
= I find the trace, and read the steps in order until the first one that's off. Often it isn't the last: the agent answered well, but from the wrong page. I repair it, make it a test case, check whether other customers had the same problem, and reply to this one.
! Asking the model why it said that.

? What do you monitor? | mid | traces
- Requests solved, handovers to a person
- Cost per request solved
- p50 and p95 of the time
- Sudden changes
= Four things: quality on a sample marked every day, cost per request solved, time at p95, and health, such as tool errors and loops stopped by the limit. I raise alerts on sudden changes. An agent that makes things up produces no technical error, so an error rate of zero doesn't reassure me.
! Only 500 errors.

? The bill tripled in a week. Where do you look? | mid | cost
- The number of steps per request
- The cache: is it still being used?
- Longer tool results
- Abnormal use, or a new model
= I split it in two: more requests, or more expensive requests? If it's per request, I look at the number of steps, then at the share of tokens read from the cache. A date added at the start of the prompt is enough to bring it to zero. Next, a tool that suddenly returns ten times more text. And in any case, I check that the ceilings exist.
! Moving to a cheaper model straight away.

? The agent takes twelve seconds to answer. How do you do better? | mid | latency
- Measure where the time goes
- Fewer steps, tools in parallel
- Cache, shorter answers, a smaller model in places
- Show it as it comes
= I look at the trace first: it may be a tool that takes five seconds. Then I remove a step, run independent tools together, shorten what it writes. And I show the answer as it's written, with a word about what's happening: twelve silent seconds and twelve visible seconds aren't the same wait.
! Blaming the model without measuring.

? Your provider goes down on a Saturday. What does the user see? | senior | routing-and-gateways
- Spaced retries, with a limit
- Another model, already tested
- An honest answer if everything fails
- The state kept, to start again
= Ideally, almost nothing. We retry twice with a pause, then move to the fallback model, which has already passed my evaluations. If that fails too, the agent says it can't answer right now and passes it on to a person. The state is saved, so we start again without redoing what was done.
! A fallback model that was never tried.

? How do you change a prompt in production? | mid | versions-and-releases
- A version, a review, evaluations
- A gradual release
- The version written in each trace
- A quick way back
= Like code. It's in Git, someone reviews it, the evaluations run. I give it to 5% of people, compare, then to everyone. Each trace carries the version number, so if things get worse, I know since when. And going back takes a minute.
! Editing it live in some interface.

? Where do you run an agent whose tasks take ten minutes? | senior | deployment
- A queue and workers, not a short function
- The state in a database
- Starting again after a stop
- Telling the person at the end
= The server records the request and answers at once. A worker takes the task from the queue and logs each step in the database. If it restarts, another picks up at the last finished step, with idempotency keys for whatever acts outside. The person gets a message at the end, and can cancel.
! A page that waits for ten minutes.

? Draw the API of an agent that takes three minutes to answer. | mid | agent-api
- Answer 202 with a number, and work behind a queue
- Show the steps live, with SSE, or tell people through a webhook
- An idempotency key against double requests
- A limit on time, size, and jobs at once
= A first address takes the request and answers 202 right away, with a number. The work goes into a queue, and workers pick it up. A second address sends the steps live with SSE, and a webhook tells other programs at the end. The client sends an idempotency key: if it tries again, it finds the same job. And I limit the size of requests, the duration, and the number of agents at once.
! Keeping the connection open for three minutes and hoping.

? What does your CI check before you ship an agent? | mid | containers-and-ci
- Ordinary tests, without a model, at each change
- A small evaluation set with the real model, the large one at night
- A threshold on the rate, and no failure on serious cases
- Secrets out of reach of outside contributions
= Two floors. First the usual tests of the tools and the permissions, without a model: they're fast and always the same. Then about twenty cases with the real model. Since it varies, I don't block for one miss: I block if the rate falls below a threshold, or if a single serious case fails. The full set runs at night. And the keys are never given to a stranger's code.
! Blocking, or running it again until it passes, without looking at why.

? You're on AWS, we're on Azure. Is that a problem? | mid | cloud-platforms
- The bricks are the same: compute, queue, database, identity, traces
- Say what you've really done, and what you don't know
- Keep the loop and the tools in an ordinary container
- A plan to learn fast
= No, but I won't pretend that I know Azure. On AWS, I ran a container, a queue, a database and an identity with few permissions, and I watched the traces and the bill. I'd look for the same bricks here. My loop and my tools are in an ordinary container, so they come with me. In the first week, I'd deploy something very small, from start to finish.
! Claiming to know everything about all three.

? The agent has been confirming wrong bookings for an hour. What do you do? | senior | incidents
- Stop the damage first: cut the tool, don't look for the cause
- Tell people, and find everyone affected
- Go back to the previous version, and keep the traces
- A report without a culprit, and a test case
= I cut the booking tool right away: the agent can still talk, it can no longer do damage. I tell the team, I set the traces aside, and I list all the bookings from that hour. Someone calls those people while we go back to yesterday's version. The cause comes afterwards. Then a report that asks "what should have stopped it?", not "who?", and the failure goes into our tests.
! Correcting the prompt live while the agent carries on.

# you
title: You and your work

? Tell me about an agent you built. | junior | projects
- The problem and the person who had it
- A choice, and the option you ruled out
- A figure, with the number of trials
- What still fails
= (Replace with your own story.) "My club received forty mails a week with the same questions. I made an agent that answers from the rules and hands over otherwise. It handles 78% of mails, over 180. I first tried with two agents; it was slower and no better. It still fails on mails that ask three questions at once."
! Five minutes on technologies, nothing on the result.

? Tell me about a time you were wrong. | mid | show-your-work
- A real mistake, not a quality in disguise
- How you found out
- What you changed so that it doesn't happen again
= (Replace.) "I had announced an improvement of eight points. When I ran it again, it was gone: I had twenty cases and a single trial. Since then I always give a range, and the script refuses to compare two versions with fewer than three trials per case."
! "I'm too much of a perfectionist."

? A colleague wants to put an agent online without tests, it's urgent. What do you do? | senior | first-eval
- Understand the urgency
- Suggest a reduced, safe version
- Ten cases in an hour, the minimum
- State the risk clearly, and in writing
= I ask what exactly is urgent. Often we can ship a version today that prepares the answers and lets a person send them. Meanwhile, we write ten cases together, which takes an hour. If the decision is to open it all anyway, I say clearly what can happen, and make sure there's a stop button.
! Saying no without suggesting anything. Or saying yes without saying anything.

? How do you explain to a director that the agent will never be right 100% of the time? | senior | human-in-the-loop
- Compare with the current situation
- Talk about consequences, not percentages alone
- Show what happens when it's wrong
- Suggest a scope where a mistake is acceptable
= I compare with today: the team makes mistakes too, and nobody measured them. Then I show what happens when the agent is wrong: it suggests, a person approves above €20, and everything can be undone. The right question isn't "is it perfect?" but "what does a mistake cost, and do we notice it?".
! Promising 100% for the next version.

? How do you keep up to date? | junior | keep-learning
- Few sources, well chosen
- Trying things on your own cases
- A recent example: adopted or ruled out, and why
= Two or three sources, ten minutes a day. Once a week, I try a single thing on my test set. Last month, for example, I tried tool search: with my twelve tools, it changed nothing, so I didn't keep it. I'll ask the question again at forty.
! A list of twenty newsletters.

? How do you work with a coding agent? | junior | coding-agents
- Explore, agree on a plan, go in small steps, prove
- Give it a way to check its work
- Read the diff, not the summary
- An example where it was wrong, and what you changed
= First I have it read the code and suggest a short plan, which I correct. Then small pieces, with a test or a command that proves it works. I read the whole diff: once, it had removed a failing test instead of fixing the bug. Since then, an automatic check refuses that. And for the sensitive parts, I have a fresh session review it, then a person.
! "It writes everything, I don't need to read any more."

? How do you know an agent project is worth it? | mid | business-value
- Start from a precise, frequent, annoying piece of work
- Count the time saved, minus mistakes to fix and watching
- A figure decided before the pilot, with the people who do the work
- Being able to suggest something simpler than an agent
= I spend time with the people who do the work, and I look for something frequent, where a mistake can be repaired. I count: the number of requests, the minutes, the share the agent would handle well, then I take away what its mistakes and the watching cost. Before the pilot, we set together the figure that will mean yes or no. And if a form is enough, I suggest the form.
! Talking about the model and the framework before the problem.

? Do you have any questions for us? | junior | the-job
- How do you measure your agents today?
- What was your last failure?
- Who reads the traces?
- What would success look like in six months?
= "How do you know your agent is improving?" and "tell me about your last failure." The answers say a lot about the team: if nobody measures and nobody remembers a failure, I'll know what I'm walking into, and where to begin.
! "No, I'm fine."
