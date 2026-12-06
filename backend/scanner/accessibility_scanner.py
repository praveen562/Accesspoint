
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright

# Locate axe-core in the project root
PROJECT_ROOT = Path(__file__).resolve().parents[2]
AXE_SCRIPT = PROJECT_ROOT / "node_modules" / "axe-core" / "axe.min.js"


def validate_website_url(url: str):
    """Validate that the input is an HTTP or HTTPS URL."""

    parsed = urlparse(url)

    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only HTTP and HTTPS URLs are supported.")

    if not parsed.hostname:
        raise ValueError("Invalid website URL.")

    return url


async def scan_accessibility(target: str):
    """
    Scan either:
    1. A public website URL
    2. A local HTML file
    """

    if not AXE_SCRIPT.exists():
        raise FileNotFoundError("axe-core is not installed.")

    target = target.strip()

    if not target:
        raise ValueError("Please provide a website URL or HTML file.")

    # Determine whether the target is a URL or local file
    parsed = urlparse(target)

    if parsed.scheme in ("http", "https"):
        validate_website_url(target)
        website = target

    else:
        file_path = Path(target).resolve()

        if not file_path.exists():
            raise FileNotFoundError(f"HTML file not found: {file_path}")

        website = file_path.as_uri()

    async with async_playwright() as playwright:

        browser = await playwright.chromium.launch(headless=True)

        try:
            page = await browser.new_page()

            # Load website or local HTML file
            await page.goto(
                website,
                wait_until="domcontentloaded",
                timeout=30000
            )

            # Inject axe-core
            await page.add_script_tag(path=str(AXE_SCRIPT))

            # Run accessibility analysis
            results = await page.evaluate("""
                async () => {
                    const results = await axe.run(document);

                    return {
                        violations: results.violations.map(violation => ({
                            id: violation.id,
                            impact: violation.impact,
                            description: violation.description,
                            help: violation.help,
                            helpUrl: violation.helpUrl,

                            nodes: violation.nodes.map(node => ({
                                target: node.target,
                                html: node.html,
                                failureSummary: node.failureSummary
                            }))
                        })),

                        passes: results.passes.length,
                        incomplete: results.incomplete.length
                    };
                }
            """)

            return results

        finally:
            await browser.close()
