import sys
import os

# Add python-ml directory to sys.path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "python-ml"))

from api import app

# Expose app for Vercel ASGI serverless handler
