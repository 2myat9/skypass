"""Extract the supplied, nested design bundle for implementation reference."""
import base64
import gzip
import json
from html.parser import HTMLParser
from pathlib import Path

class Bundle(HTMLParser):
    def __init__(self):
        super().__init__()
        self.kind = None
        self.data = {}

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            self.kind = dict(attrs).get("type")

    def handle_endtag(self, tag):
        if tag == "script":
            self.kind = None

    def handle_data(self, data):
        if self.kind and self.kind.startswith("__bundler/"):
            self.data[self.kind] = data

def unpack(raw):
    bundle = Bundle()
    bundle.feed(raw)
    return bundle

def decode(asset):
    raw = base64.b64decode(asset["data"])
    return gzip.decompress(raw) if asset.get("compressed") else raw

out = Path("generated-artifacts/design-reference")
out.mkdir(parents=True, exist_ok=True)
source = Path("artifacts/claude-design/index.html").read_text()
outer = unpack(source)
# Font redistribution requires keeping the bundled license notices.
fonts = Path("artifacts/claude-design/public/fonts")
fonts.mkdir(parents=True, exist_ok=True)
license_start = source.index("<!--") + 4
license_end = source.index("-->", license_start)
(fonts / "LICENSE.txt").write_text(source[license_start:license_end].strip() + "\n")
manifest = json.loads(outer.data["__bundler/manifest"])
for i, key in enumerate(json.loads(outer.data["__bundler/page_order"]), 1):
    inner = unpack(decode(manifest[key]).decode())
    template = json.loads(inner.data["__bundler/template"])
    assets = json.loads(inner.data["__bundler/manifest"])
    # Keep templates readable; save embedded assets separately.
    for asset_id, asset in assets.items():
        mime = asset["mime"]
        extension = {"font/woff2": "woff2", "image/png": "png", "image/svg+xml": "svg",
                     "application/javascript": "js", "text/javascript": "js"}.get(mime, "bin")
        dest = out / f"{asset_id}.{extension}"
        if not dest.exists():
            dest.write_bytes(decode(asset))
        template = template.replace(asset_id, dest.name)
    (out / f"screen-{i}.html").write_text(template)
print(f"Extracted eight source designs into {out}")
