"""pip install "mcp>=2"   then   python mcp_server.py"""
import sys

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

server = MCPServer("flat")
bookings = {"B-204": {"guest": "Nora", "leaves": "11:00"}}


@server.tool()
def get_booking(number: str) -> dict:
    """Reads a booking of the flat: guest and check-out time.

    Args:
        number: Number of the booking, for example B-204
    """
    if number not in bookings:
        raise ToolError(f"No booking {number}. Numbers look like B-204: ask the guest for theirs.")
    return bookings[number]


@server.resource("flat://guide")
def guide() -> str:
    """The guide given to the guests."""
    return "Heating: turn the valve at the bottom left."


if __name__ == "__main__":
    # On stdio, print() would break the protocol: it goes to stderr. ~ En stdio, print() casserait le protocole : on écrit sur stderr.
    print("The server is ready", file=sys.stderr)
    server.run(transport="stdio")
