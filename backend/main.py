import os
import subprocess
import uvicorn
from app.main import app  # Expose FastAPI app for `uvicorn main:app`

if __name__ == "__main__":
    # Auto-build frontend if dist is missing
    _HERE = os.path.dirname(os.path.abspath(__file__))
    _FRONTEND = os.path.join(os.path.dirname(_HERE), "frontend")
    _DIST = os.path.join(_FRONTEND, "dist", "index.html")

    if not os.path.isfile(_DIST):
        print("[AgentFlow] Frontend dist not found — building React app now...")
        result = subprocess.run(
            ["npm", "run", "build"],
            cwd=_FRONTEND,
            shell=True
        )
        if result.returncode != 0:
            print("[AgentFlow] ⚠ Frontend build failed. Backend will still start but UI may not load.")
        else:
            print("[AgentFlow] ✅ Frontend built successfully.")
    else:
        print(f"[AgentFlow] ✅ Frontend dist found at {_DIST}")

    print("[AgentFlow] 🚀 Starting server → open http://127.0.0.1:8000 in your browser")
    uvicorn.run("main:app", host="0.0.0.0", port=int(os.environ.get("PORT", 8000)))
