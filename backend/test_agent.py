#!/usr/bin/env python
import sys
import os
import datetime

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.models import MrBookingSessionState
from app.services.booking_agent import process_agent_step
from app.config import settings

def run_cli_test():
    print("=" * 65)
    print(" [7SistersLab MR Appointment Booking Agent - CLI Simulator]")
    print(f" Target Calendar: {settings.DEFAULT_CALENDAR_ACCOUNT}")
    print("=" * 65)
    print(" Type your responses below (e.g. 'BOOK', '1', 'Rajesh', 'Sun Pharma', 'CONFIRM').")
    print(" Type 'exit' or 'quit' to stop.\n")

    session = MrBookingSessionState(
        session_id=f"sess-cli-{int(datetime.datetime.now().timestamp())}",
        sender_id="fb-user-cli-tester",
        channel="messenger",
        created_at=datetime.datetime.utcnow().isoformat(),
        updated_at=datetime.datetime.utcnow().isoformat()
    )

    # Initial trigger
    session, msg, tool_log = process_agent_step(session, "BOOK", bypass_ist_window=True)
    print(f"\n[AGENT]:\n{msg}\n")
    if tool_log:
        print(f" [MCP Tool Log]: {tool_log.tool_name} -> {tool_log.result}\n")

    while True:
        try:
            user_input = input("[YOU]: ")
            if not user_input.strip():
                continue
            if user_input.lower() in ["exit", "quit"]:
                print("Exiting CLI simulator.")
                break

            session, msg, tool_log = process_agent_step(session, user_input, bypass_ist_window=True)
            print(f"\n[AGENT]:\n{msg}\n")
            if tool_log:
                print(f" [MCP Tool Execution]: {tool_log.tool_name} -> {tool_log.result}\n")
                
            if session.step == "CONFIRMED":
                print(" Booking completed successfully! Google Calendar invite link generated above.")
                break
        except (KeyboardInterrupt, EOFError):
            print("\nExiting.")
            break

if __name__ == "__main__":
    run_cli_test()
