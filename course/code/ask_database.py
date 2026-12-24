import sqlite3

from llm import chat

TODAY = "Today is 2026-12-24."
TABLE = "bookings(id, flat, guest, arrives DATE, nights, price, paid)\nprice: euros for the whole stay. paid: 1 when the whole stay is paid, else 0."
VIEW = "stays(id, flat, guest, arrives DATE, nights, price_euros, money_received, money_missing)\nOne line for each booking."
ALLOWED = {sqlite3.SQLITE_SELECT, sqlite3.SQLITE_READ, sqlite3.SQLITE_FUNCTION}


def run(db, query, limit=50):
    """The rules are in the database, not in the prompt. ~ Les règles sont dans la base, pas dans le prompt."""
    db.set_authorizer(lambda action, *_: sqlite3.SQLITE_OK if action in ALLOWED else sqlite3.SQLITE_DENY)
    budget = iter(range(1000))
    db.set_progress_handler(lambda: next(budget, None) is None, 1000)  # stops a query that never ends ~ arrête une requête sans fin
    try:
        cursor = db.execute(query)
        return [tuple(column[0] for column in cursor.description), *cursor.fetchmany(limit)]
    finally:
        db.set_authorizer(None)
        db.set_progress_handler(None, 0)


def ask(db, question, schema, tries=3):
    messages = [
        {"role": "system", "content": f"Write one SQLite query that answers the question. Only the query.\n{schema}\n{TODAY}"},
        {"role": "user", "content": question},
    ]
    for _ in range(tries):
        query = chat(messages)["content"].strip().removeprefix("```sql").removesuffix("```").strip()
        try:
            return query, run(db, query)
        except sqlite3.Error as problem:
            messages += [{"role": "assistant", "content": query}, {"role": "user", "content": f"Error: {problem}. Correct the query."}]
    return query, None


if __name__ == "__main__":
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE bookings (id, flat, guest, arrives, nights, price, paid)")
    db.executemany("INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?, ?)", [
        ("B-201", "Studio", "Nora", "2026-12-26", 3, 270, 1),
        ("B-202", "Studio", "Tom", "2027-01-02", 2, 180, 0),
        ("B-203", "Loft", "Mia", "2027-01-05", 4, 640, 0),
    ])
    db.execute("""CREATE VIEW stays AS SELECT id, flat, guest, arrives, nights, price AS price_euros,
        price * paid AS money_received, price * (1 - paid) AS money_missing FROM bookings""")
    for schema in (TABLE, VIEW):
        query, rows = ask(db, "How much money is still to be paid, by flat?", schema)
        print(query, *rows, "", sep="\n")
    try:
        run(db, "DELETE FROM bookings")
    except sqlite3.Error as problem:
        print("DELETE:", problem)
