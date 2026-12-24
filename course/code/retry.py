import random
import time


class Busy(Exception):
    """The server says 429 or 503: it may work later."""


def call_with_retries(call, tries=5, first_wait=1.0, longest_wait=30.0):
    for attempt in range(tries):
        try:
            return call()
        except Busy as error:
            if attempt == tries - 1:
                raise
            # Use the delay the server asks for, or wait longer each time, at random.
            # ~ On prend le délai demandé par le serveur, sinon on attend de plus en plus, au hasard.
            wait = getattr(error, "retry_after", None) or random.uniform(0, min(longest_wait, first_wait * 2**attempt))
            time.sleep(wait)


if __name__ == "__main__":
    answers = iter([Busy(), Busy(), "hello"])

    def server():
        answer = next(answers)
        if isinstance(answer, Exception):
            raise answer
        return answer

    print(call_with_retries(server, first_wait=0.1))
