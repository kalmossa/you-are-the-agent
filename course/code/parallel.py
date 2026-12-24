import time
from concurrent.futures import ThreadPoolExecutor


def weather(city):
    time.sleep(1)  # a slow service ~ un service lent
    return f"{city}: 12 °C"


calls = [("c1", "Paris"), ("c2", "Lyon"), ("c3", "Lille")]

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=8) as pool:
    results = list(pool.map(lambda call: weather(call[1]), calls))

# Every result goes back with the number of its call. ~ Chaque résultat repart avec le numéro de son appel.
messages = [{"role": "tool", "tool_call_id": id, "content": result} for (id, _), result in zip(calls, results)]
print(messages)
print(f"{time.perf_counter() - start:.1f} s")
