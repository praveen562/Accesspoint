
from uuid import uuid4
import logging

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl

from scanner.accessibility_scanner import scan_accessibility


# -------------------- LOGGING --------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# -------------------- FASTAPI APP --------------------

app = FastAPI(
    title="AccessPilot API",
    description="AI-powered Accessibility Auditor and Auto-Repair System",
    version="1.0.0"
)


# -------------------- CORS --------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------- REQUEST MODEL --------------------

class ScanRequest(BaseModel):
    url: HttpUrl


# -------------------- HOME --------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to AccessPilot!",
        "status": "running"
    }


# -------------------- HEALTH CHECK --------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "backend": "operational"
    }


# -------------------- ACCESSIBILITY SCAN --------------------

@app.post("/api/scans")
async def create_scan(request: ScanRequest):

    website_url = str(request.url)

    logger.info("Starting accessibility scan: %s", website_url)

    try:

        # Run Playwright + axe-core scanner
        results = await scan_accessibility(website_url)

        violations = []

        for violation in results["violations"]:

            affected_nodes = []

            for node in violation["nodes"]:

                affected_nodes.append({
                    "selector": node.get("target", []),
                    "html": node.get("html", ""),
                    "failure_summary": node.get("failureSummary") or ""
                })

            violations.append({

                "id": violation["id"],

                "impact": violation.get("impact") or "unknown",

                "description": violation.get("description", ""),

                "help": violation.get("help", ""),

                "help_url": violation.get("helpUrl", ""),

                "tags": violation.get("tags", []),

                "affected_nodes": affected_nodes
            })

        # Prepare frontend-compatible response
        response = {
            "scan_id": str(uuid4()),

            "status": "completed",

            "website": website_url,

            "total_violations": len(violations),

            "passed_checks": results["passes"],

            "incomplete_checks": results["incomplete"],

            "violations": violations
        }

        logger.info(
            "Scan completed: %s violations found",
            len(violations)
        )

        return response

    except Exception as error:

        logger.exception("Accessibility scan failed")

        raise HTTPException(
            status_code=500,
            detail={
                "error_type": type(error).__name__,
                "error_message": str(error)
            }
        )
