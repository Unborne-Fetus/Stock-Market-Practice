"""Publish daily historical IEX reference prices, with their original trading dates."""
import datetime as dt, json, math, os, re, subprocess, sys, urllib.request
from pathlib import Path
INDEX = "https://iextrading.com/api/1.0/hist"
ATTRIBUTION = "Data provided for free by IEX. By accessing or using IEX Historical Data, you agree to the IEX Historical Data Terms of Use."
TERMS = "https://www.iex.io/legal/hist-data-terms"
def fetch_json(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent":"StockMarketPractice educational data collector"}), timeout=60) as response:
        return json.load(response)
def choose(index, requested=None):
    for day in sorted(index, reverse=True):
        if not re.fullmatch(r"\d{8}", day) or (requested and day != requested):
            continue
        for item in index[day]:
            if str(item.get("feed","")).upper() == "TOPS" and str(item.get("version","")).startswith("1.6") and str(item.get("link","")).startswith("https://"):
                return day, item["link"]
    raise RuntimeError("No matching TOPS 1.6 archive published")
def merge(previous, day, raw, symbols):
    history = {k:list(v) for k,v in previous.get("history",{}).items() if k in symbols and isinstance(v,list)} if previous.get("source")=="IEX HIST" else {}
    quotes = dict(previous.get("quotes",{})) if previous.get("source")=="IEX HIST" else {}
    for k,x in raw.items():
        if k not in symbols or not math.isfinite(x["price"]) or x["price"]<=0: continue
        stamp=x["time"]; price=x["price"]
        rows={int(t):float(p) for t,p in history.get(k,[]) if isinstance(t,(int,float)) and isinstance(p,(int,float)) and p>0}
        rows[stamp]=price
        # One observation per UTC trading date, preserve newest actual observation.
        daily={}
        for t,p in sorted(rows.items()):
            key=dt.datetime.fromtimestamp(t/1000,dt.timezone.utc).date().isoformat()
            daily[key]=[t,p]
        points=sorted(daily.values())[-200:]
        history[k]=points
        latest=points[-1]
        prev=points[-2][1] if len(points)>1 else None
        quotes[k]={"price":latest[1],"time":latest[0],"change":(latest[1]/prev-1)*100 if prev else None,"source":"IEX HIST","reference":True}
    return {"version":1,"generatedAt":int(dt.datetime.now(dt.timezone.utc).timestamp()*1000),"source":"IEX HIST","attribution":ATTRIBUTION,"terms":TERMS,"session":max(day,previous.get("session","") if previous.get("source")=="IEX HIST" else ""),"quotes":quotes,"history":history,"news":{}}
def main():
    out,old,decoder=sys.argv[1:4]
    requested=os.environ.get("IEX_DATE") or None
    source=Path("app.js").read_text()
    catalog=json.loads(re.search(r"^const A=(\{[^\n]+\});$",source,re.M).group(1))
    symbols=[k for k,v in catalog.items() if v[1]!="crypto"]
    try: previous=json.loads(Path(old).read_text())
    except (OSError,ValueError): previous={}
    day,url=choose(fetch_json(INDEX),requested)
    if not requested and previous.get("source")=="IEX HIST" and previous.get("session","")>=day:
        print("Latest available IEX session already published.")
        Path(out).write_text(json.dumps(previous,separators=(",",":")));return
    print("Processing IEX historical session",day,flush=True)
    curl=subprocess.Popen(["curl","--fail","--location","--silent","--show-error","--connect-timeout","30","--max-time","4800",url],stdout=subprocess.PIPE)
    try:
        parsed=subprocess.run([decoder,day,",".join(symbols)],stdin=curl.stdout,stdout=subprocess.PIPE,check=True,timeout=5100)
    finally:
        curl.stdout.close()
        code=curl.wait()
    if code: raise RuntimeError("IEX download failed")
    raw=json.loads(parsed.stdout)
    if len(raw)<20: raise RuntimeError("Insufficient valid IEX observations")
    result=merge(previous,day,raw,symbols)
    Path(out).write_text(json.dumps(result,separators=(",",":")))
    print("Published reference observations for",len(raw),"symbols")
if __name__=="__main__": main()
