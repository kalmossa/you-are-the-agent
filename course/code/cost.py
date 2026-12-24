def cost_of_a_run(steps, start=3000, per_step=800, written=150, price_in=1.0, price_out=5.0, cached=None):
    """The price of an agent that reads its whole conversation again at every step. Prices are per million tokens."""
    total, window = 0, start
    for step in range(steps):
        already_read = window - per_step if step else 0
        if cached is None:
            total += window * price_in
        else:
            new = window - already_read
            total += already_read * price_in * cached + new * price_in * 1.25
        total += written * price_out
        window += per_step
    return total / 1_000_000


if __name__ == "__main__":
    for steps in (1, 10, 20, 40):
        print(f"{steps:>2} steps: {cost_of_a_run(steps):.3f}   with a cache: {cost_of_a_run(steps, cached=0.1):.3f}")
