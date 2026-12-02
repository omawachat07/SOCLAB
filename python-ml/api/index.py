import importlib.util
import os
import sys

# Resolve python-ml directory (parent of api/)
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

# Load api.py explicitly so the python-ml/api/ package never shadows api.py
spec = importlib.util.spec_from_file_location("soc_api_module", os.path.join(BASE_DIR, "api.py"))
soc_api_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(soc_api_module)

# Expose FastAPI ASGI app for Vercel serverless runtime
app = soc_api_module.app
