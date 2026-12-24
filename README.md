# You are the agent

[Français](README.fr.md)

### [▶ Play in your browser](https://kalmossa.github.io/you-are-the-agent/)

**A short game to learn how AI agents work, by taking the place of one.** You see nothing but the text in its window and
a few tools. Nothing to install, no account, no AI running while you play.

[![The game: on the left the only text you can see, on the right the tools you can use](docs/game.jpg)](https://kalmossa.github.io/you-are-the-agent/)

| Mission | What happens to you | What you learn |
|---|---|---|
| 1. Blind (guided) | You have to fix a bug in files you can't see | Why an agent says “done” when it isn't |
| 2. No answer | The bank stops answering in the middle of a payment | Errors, retries and duplicates |
| 3. Small memory | Your window is full and something has to go | The context window, and what a summary loses |
| 4. Who is talking? | An order is hidden in a customer's ticket | Prompt injection |
| 5. The brief | You hand the work to another agent | Delegation between several agents |

After each mission you get:

- what was really going on, and what you missed;
- the idea to remember, with practical tips;
- what a model really writes in your place, and how many tokens your game would have cost;
- ten games played by a real model on the same mission, move by move;
- a rule to give your own agents. The notebook gathers them, ready to paste into `CLAUDE.md` or `AGENTS.md`.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or later. There is nothing to install.

```
npm start
```

Then open http://localhost:4300.

## The rule that makes it work

You can only use a file name, a number or a piece of information **while a block that mentions it is in your window**.
If you forget Nora's message, you can't tell the restaurant about her allergy any more, even if you remember it
yourself. The agent doesn't.

Token counts are an estimate: about four characters per token, always counted on the English text so that both languages
play the same. Windows are kept very small on purpose.

## The games played by the AI

They are real games, saved in [`recordings/`](recordings). The model gets the same window, the same tools and the same
number of steps as you, always in English. It picks each move from a numbered list and has no other memory. A game is
passed with two stars or more. A few games with one small model tell you about that model, not about AI in general.

To record your own with [Ollama](https://ollama.com):

```
npm run record -- qwen3.5:9b 10
```

## Add a mission

A mission is one JSON file in [`levels/`](levels), with no code to write. Copy an existing one, add its name to
`levels/index.json`, then run:

```
npm test
```

The tests play your mission 40,000 times at random. They check that it can be won, that every ending can be reached, that
nobody gets stuck, and that every text exists in English and French.

| Field | Role |
|---|---|
| `capacity`, `steps` | Size of the window in tokens, number of tool calls |
| `tools` | What the player can do. The first result whose `when` matches is shown |
| `reveals` | The choices a text makes possible while it is in the window |
| `summary` | What is left of a text once summarised |
| `endings` | Checked in order, the first match wins. The last one has no `when` |
| `coach`, `hints` | Step by step guidance, and hints the player can ask for |
| `lesson` | The idea, the tips and the rule kept in the notebook |
| `facts` | What is revealed at the end |
| `solution` | A sequence of calls that earns three stars |

The rules are in [`src/engine.js`](src/engine.js), with no dependency, and shared by the game, the tests and the
recordings.
