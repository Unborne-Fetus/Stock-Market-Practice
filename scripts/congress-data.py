"""Build a bounded, noncommercial educational snapshot from official House PTRs."""
import csv
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from io import BytesIO, StringIO
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.request import urlopen
from zipfile import ZipFile

CLERK = "https://disclosures-clerk.house.gov/public_disc"
US_DATE = r"\d{1,2}/\d{1,2}/\d{4}"
DOLLARS = r"\$[\d,]+"
ROW = re.compile(rf"\s+(?P<side>P|S(?: \(partial\))?|E)\s+(?P<traded>{US_DATE})\s+{US_DATE}\s+(?P<low>{DOLLARS})\s*[-–]\s*(?P<high>{DOLLARS})?")
SYMBOL = re.compile(r"\(([A-Z][A-Z0-9.$-]{0,12})\)\s*\[ST\]")
HOUSE = "U.S. House"
ACTIONS = {"P": "Buy", "S": "Sell", "S (partial)": "Partial sale", "E": "Exchange"}


def download(url, limit):
    with urlopen(url, timeout=12) as response:
        data = response.read(limit + 1)
        if len(data) > limit:
            raise ValueError("Official file exceeded size limit")
        return data


def iso_day(value):
    return datetime.strptime(value, "%m/%d/%Y").date().isoformat()


def reports(year):
    data = download(f"{CLERK}/financial-pdfs/{year}FD.zip", 2_000_000)
    with ZipFile(BytesIO(data)) as archive:
        with archive.open(f"{year}FD.txt") as entry:
            table = entry.read(4_000_001)
    if len(table) > 4_000_000:
        raise ValueError("Official index exceeded size limit")
    for row in csv.DictReader(StringIO(table.decode("utf-8-sig")), delimiter="\t"):
        if row["FilingType"] != "P" or not re.fullmatch(r"\d{7,10}", row["DocID"]):
            continue
        filed = iso_day(row["FilingDate"])
        who = " ".join(row[k].strip() for k in ("First", "Last", "Suffix") if row[k].strip())
        district = row["StateDst"]
        if who and re.fullmatch(r"[A-Z]{2}\d{2}", district):
            yield (filed, year, row["DocID"], who, district)


def parse_layout(layout, report):
    filed, year, docid, who, district = report
    if not re.search(r"(?m)^Status:\s+Member\s*$", layout) or f"Filing ID #{docid}" not in layout:
        return None
    result = []
    for page in layout.split("\f"):
        header = re.search(r"(?m)^ID\s+Owner\s+Asset\s+Transaction\s+Date", page)
        if not header:
            continue
        asset_start = header.start() - page.rfind("\n", 0, header.start()) - 1
        asset_start += header.group(0).index("Asset")
        lines = page[header.end():].splitlines()
        for n, line in enumerate(lines):
            row = ROW.search(line)
            if not row:
                continue
            asset = line[asset_start:row.start()].strip()
            holder_code = line[:asset_start].strip().split()
            holder = {"SP": "Spouse", "DC": "Dependent child", "JT": "Joint"}.get(
                holder_code[-1] if holder_code else "", "")
            if not asset:
                continue
            high = row["high"]
            for extra in lines[n+1:n+4]:
                if not extra.strip() or ROW.search(extra) or re.search(r"\s{2,}:\s", extra):
                    break
                if not high:
                    found = re.search(r"\s{3,}("+DOLLARS+r")(?:\s|$)", extra)
                    if found:
                        high = found[1]
                more = re.split(r"\s{3,}", extra[asset_start:].strip(), 1)[0]
                if more and not more.startswith("$") and not SYMBOL.search(asset):
                    asset += " " + more
            symbol = SYMBOL.search(asset)
            if not symbol or not high:
                continue
            title = asset[:symbol.start()].strip()
            try:
                trade_date = iso_day(row["traded"])
            except ValueError:
                continue
            if not title or trade_date > filed:
                continue
            result.append(dict(member=who, chamber=HOUSE, district=district, ticker=symbol[1],
                asset=title, holder=holder, action=ACTIONS[row["side"]], tradeDate=trade_date, filedDate=filed,
                amount=f"{row['low']} – {high}", id=docid,
                source=f"{CLERK}/ptr-pdfs/{year}/{docid}.pdf"))
    return result


def read_report(report):
    filed, year, docid, *_ = report
    try:
        raw = download(f"{CLERK}/ptr-pdfs/{year}/{docid}.pdf", 4_000_000)
        layout = subprocess.run(["pdftotext", "-layout", "-enc", "UTF-8", "-", "-"],
            input=raw, check=True, capture_output=True, timeout=12).stdout.decode("utf-8")
        return parse_layout(layout, report)
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        print(f"House filing {docid} skipped: {type(exc).__name__}", file=sys.stderr)
        return None


def main(output):
    now = datetime.now(timezone.utc)
    since = now.date() - timedelta(days=21)
    index = [row for year in sorted({since.year, now.year}) for row in reports(year)]
    latest = sorted((r for r in index if since.isoformat() <= r[0] <= now.date().isoformat()),
        key=lambda r: (r[0], int(r[2])), reverse=True)[:45]
    with ThreadPoolExecutor(max_workers=6) as pool:
        parsed = list(pool.map(read_report, latest))
    rows = [trade for group in parsed if group is not None for trade in group]
    if not rows or sum(group is not None for group in parsed) < len(latest) / 2:
        raise SystemExit("Not enough source-verified electronic filings. Keeping prior snapshot.")
    out = Path(output)
    candidate = out.with_suffix(".tmp")
    candidate.write_text(json.dumps(dict(version=1, checkedAt=now.isoformat(timespec="seconds"),
        windowStart=min(r[0] for r in latest), filingsChecked=len(latest),
        filingsParsed=sum(group is not None for group in parsed), trades=rows),
        ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    candidate.replace(out)
    print(f"{len(rows)} stock transactions from {len(latest)} recent House filings checked")


if __name__ == "__main__":
    main(sys.argv[1])
