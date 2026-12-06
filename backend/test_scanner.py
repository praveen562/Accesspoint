
import asyncio
from pathlib import Path

from scanner.accessibility_scanner import scan_accessibility


async def main():
    project_root = Path(__file__).resolve().parents[1]

    test_file = project_root / "test-sites" / "bad_website.html"

    print("\nStarting AccessPilot accessibility scan...\n")

    results = await scan_accessibility(str(test_file))

    violations = results["violations"]

    print("=" * 55)
    print("ACCESSPILOT SCAN RESULTS")
    print("=" * 55)

    print(f"Total violations: {len(violations)}")
    print(f"Passed checks: {results['passes']}")
    print(f"Incomplete checks: {results['incomplete']}")

    print("\nDETECTED ACCESSIBILITY ISSUES")
    print("-" * 55)

    for index, violation in enumerate(violations, start=1):
        print(f"\n{index}. {violation['id']}")
        print(f"   Impact: {violation['impact']}")
        print(f"   Description: {violation['description']}")
        print(f"   Affected elements: {len(violation['nodes'])}")

        for node in violation["nodes"][:3]:
            print(f"   Selector: {node['target']}")

    print("\nScan completed successfully!")


if __name__ == "__main__":
    asyncio.run(main())
