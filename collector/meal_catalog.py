"""Export a public, read-only meal-planning snapshot through the existing parser.

Never connects to Telegram, publishes bot code or reads user data/secrets.
"""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import subprocess
import tempfile
import time
from .collect import ROOT, resources, failure_category, select_sources
from .fetch import Fetcher, SourceUnavailable
from .prices import parse_prices

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--sources', default='lidl,maxi,gomex,aman,metro,matijevic')
    parser.add_argument('--budget', type=int, default=180)
    parser.add_argument('--output', default=str(ROOT/'miniapp/data/catalog.json'))
    args = parser.parse_args()
    sources = select_sources(json.loads((ROOT/'collector/sources.json').read_text()), args.sources)
    snapshot = {'fetchedAt': datetime.now(timezone.utc).isoformat(), 'sources': [], 'failures': []}
    fetcher = Fetcher(deadline=time.monotonic()+max(30,min(2400,args.budget)))
    for source in sources:
        try:
            dataset=json.loads(fetcher.read('https://data.gov.rs/api/1/datasets/'+source['id']+'/',{'data.gov.rs'},metadata=True))
            candidates=resources(dataset,source)
            last=None
            for resource in candidates:
                try:
                    offers,stats=parse_prices(fetcher.read(resource['url'],set(source['hosts'])),source)
                    snapshot['sources'].append({'source':source,'offers':offers,'date':stats['date']})
                    print(json.dumps({'source':source['alias'],'accepted':len(offers),'date':stats['date']}),flush=True)
                    break
                except (OSError,ValueError,SourceUnavailable) as exc: last=exc
            else: raise ValueError('No usable current resource') from last
        except (OSError,ValueError,SourceUnavailable) as exc:
            snapshot['failures'].append({'source':source['alias'],'reason':failure_category(exc)})
    if not snapshot['sources']:
        raise SystemExit('No fresh sources. Existing snapshot retained; the app will expire old offers.')
    output=Path(args.output).resolve();output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'public-prices.json';path.write_text(json.dumps(snapshot,ensure_ascii=False))
        subprocess.run(['node',str(ROOT/'miniapp/export-catalog.mjs'),str(path),str(output)],check=True)

if __name__=='__main__': main()
