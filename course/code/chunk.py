import re


def chunk(document, title, size=600):
    """Cuts at the headings, then between paragraphs. Every piece says where it comes from."""
    pieces = []
    for section in re.split(r"\n(?=## )", document.strip()):
        heading = section.split("\n")[0].lstrip("# ") if section.startswith("## ") else ""
        body = section.split("\n", 1)[1] if heading else section
        piece = ""
        for paragraph in body.strip().split("\n\n"):
            if piece and len(piece) + len(paragraph) > size:
                pieces.append((heading, piece))
                piece = ""
            piece = f"{piece}\n\n{paragraph}".strip()
        pieces.append((heading, piece))
    return [{"text": f"{title} > {heading}\n{piece}" if heading else f"{title}\n{piece}", "heading": heading} for heading, piece in pieces]


if __name__ == "__main__":
    guide = """## Heating
Turn the valve at the bottom left. It takes 20 minutes.

## Leaving
Leave before 11 am.

A late check-out costs 15 euros."""
    for piece in chunk(guide, "Guide of the flat", size=30):
        print(repr(piece["text"]))
