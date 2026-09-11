#!/usr/bin/env python
import uvicorn
import os
import sys

# Ensure backend directory is in python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    print("=" * 65)
    print(" [7SistersLab MR Booking Agent - Python FastAPI Backend]")
    print(" Target Google Calendar Account: sujeetpandey502@gmail.com")
    print(" Server URL: http://localhost:8000")
    print(" Webhook Endpoint: http://localhost:8000/webhooks/meta-booking")
    print(" Interactive API Specs: http://localhost:8000/docs")
    print("=" * 65)
    
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
