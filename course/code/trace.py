import json
import time
import uuid
from contextlib import contextmanager

spans, stack = [], []


@contextmanager
def span(name, **attributes):
    """One line per thing the agent did: what, how long, inside what."""
    me = {"id": uuid.uuid4().hex[:8], "parent": stack[-1]["id"] if stack else None, "name": name, "attributes": attributes}
    stack.append(me)
    start = time.perf_counter()
    try:
        yield me["attributes"]
    except Exception as error:
        me["attributes"]["error.type"] = type(error).__name__
        raise
    finally:
        me["ms"] = round((time.perf_counter() - start) * 1000)
        spans.append(stack.pop())


if __name__ == "__main__":
    # The names are those of OpenTelemetry. ~ Les noms sont ceux d'OpenTelemetry.
    with span("invoke_agent flat", **{"gen_ai.operation.name": "invoke_agent", "gen_ai.agent.name": "flat"}):
        with span("chat qwen3.5:9b", **{"gen_ai.operation.name": "chat"}) as attributes:
            time.sleep(0.05)
            attributes.update({"gen_ai.usage.input_tokens": 812, "gen_ai.usage.output_tokens": 34})
        with span("execute_tool get_booking", **{"gen_ai.operation.name": "execute_tool", "gen_ai.tool.name": "get_booking"}):
            time.sleep(0.02)
    for line in spans:
        print(json.dumps(line))
