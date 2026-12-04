"""Smoke-test the built container without sending newsletter subscriptions."""
import json
import urllib.request
import urllib.error

base = "http://127.0.0.1:3000"
for path in ["/", "/beta", "/protocol", "/about", "/dtf-guide", "/pressrelease", "/terms", "/privacy", "/risk", "/contact"]:
    with urllib.request.urlopen(base + path, timeout=60) as response:
        html = response.read().decode()
        assert response.status == 200, path
        assert "<html" in html, path
        if path == "/beta":
            assert "Base mainnet" in html and "Launch DTF" in html, path
    print("PASS", path)
# Old site URLs keep working through permanent redirects.
for old, new in [("/aboutus", "/about"), ("/contactus", "/contact")]:
    with urllib.request.urlopen(base + old, timeout=60) as response:
        assert response.status == 200 and response.url.endswith(new), old
    print("PASS", old, "->", new)
with urllib.request.urlopen(base + "/api/health") as response:
    assert json.load(response)["service"] == "main-website"
request = urllib.request.Request(base + "/api/subscribe", data=b"{}", headers={"Content-Type": "application/json"})
try:
    urllib.request.urlopen(request)
    raise AssertionError("Newsletter must be unavailable without runtime secrets")
except urllib.error.HTTPError as error:
    assert error.code == 503, error.code
print("PASS health and missing newsletter configuration")
