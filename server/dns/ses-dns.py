#!/usr/bin/env python3
"""Add the Amazon SES records for sayhallelujah.app to Namecheap DNS.

Run it on a server whose IP is whitelisted in Namecheap (Profile > Tools >
Namecheap API Access). It asks for your Namecheap username and API key at a
hidden prompt, so the key never lands in a file or your shell history.

Namecheap's setHosts call replaces every record on the domain. This script
reads the current records first, keeps all of them, adds only the missing
SES records, shows you the full list and waits for "y" before it saves.
"""
import getpass
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

SLD = "sayhallelujah"
TLD = "app"
API = "https://api.namecheap.com/xml.response"
NS = {"nc": "http://api.namecheap.com/xml.response"}

# (host, type, value) — from the SES identity page in us-east-2.
NEW_RECORDS = [
    ("atn3obllpujp5xlhfdrds3w6xxxl43ek._domainkey", "CNAME",
     "atn3obllpujp5xlhfdrds3w6xxxl43ek.dkim.amazonses.com"),
    ("n2hdn4fw7tqzzlrekk3gmoqmvxnp6yxr._domainkey", "CNAME",
     "n2hdn4fw7tqzzlrekk3gmoqmvxnp6yxr.dkim.amazonses.com"),
    ("b53rzqnp4r5rpbrasnuqr4vk6v2yyhcf._domainkey", "CNAME",
     "b53rzqnp4r5rpbrasnuqr4vk6v2yyhcf.dkim.amazonses.com"),
    ("_dmarc", "TXT", "v=DMARC1; p=none;"),
]


def public_ip():
    with urllib.request.urlopen("https://api.ipify.org", timeout=15) as r:
        return r.read().decode().strip()


def call(auth, command, extra):
    params = dict(auth, Command=command, SLD=SLD, TLD=TLD, **extra)
    body = urllib.parse.urlencode(params).encode()
    with urllib.request.urlopen(API, data=body, timeout=30) as r:
        root = ET.fromstring(r.read())
    if root.get("Status") != "OK":
        errors = [e.text for e in root.findall(".//nc:Errors/nc:Error", NS)]
        sys.exit("Namecheap said no: " + "; ".join(e or "?" for e in errors))
    return root


def main():
    user = input("Namecheap username: ").strip()
    key = getpass.getpass("Namecheap API key (hidden): ").strip()
    ip = public_ip()
    print(f"Calling from IP {ip} (this one must be whitelisted).")
    auth = {"ApiUser": user, "ApiKey": key, "UserName": user, "ClientIp": ip}

    root = call(auth, "namecheap.domains.dns.getHosts", {})
    result = root.find(".//nc:DomainDNSGetHostsResult", NS)
    email_type = result.get("EmailType") or "NONE"
    hosts = [
        {
            "name": h.get("Name"),
            "type": h.get("Type"),
            "value": h.get("Address"),
            "mxpref": h.get("MXPref") or "10",
            "ttl": h.get("TTL") or "1800",
        }
        for h in result.findall("nc:host", NS)
    ]

    have = {(h["name"].lower(), h["type"].upper()) for h in hosts}
    added = []
    for name, rtype, value in NEW_RECORDS:
        if (name.lower(), rtype) in have:
            print(f"Already there, skipping: {rtype} {name}")
            continue
        hosts.append({"name": name, "type": rtype, "value": value,
                      "mxpref": "10", "ttl": "1800"})
        added.append(name)

    if not added:
        print("Nothing to add. All SES records are already in place.")
        return

    print(f"\nEmail setting stays: {email_type}")
    print("Records after the change:")
    for h in hosts:
        mark = "  + " if h["name"] in added else "    "
        print(f"{mark}{h['type']:6} {h['name']:50} {h['value']}")
    if input("\nSave these records? [y/N] ").strip().lower() != "y":
        print("Stopped. Nothing changed.")
        return

    extra = {"EmailType": email_type}
    for i, h in enumerate(hosts, start=1):
        extra[f"HostName{i}"] = h["name"]
        extra[f"RecordType{i}"] = h["type"]
        extra[f"Address{i}"] = h["value"]
        extra[f"TTL{i}"] = h["ttl"]
        if h["type"] == "MX":
            extra[f"MXPref{i}"] = h["mxpref"]

    root = call(auth, "namecheap.domains.dns.setHosts", extra)
    ok = root.find(".//nc:DomainDNSSetHostsResult", NS)
    if ok is None or ok.get("IsSuccess", "").lower() != "true":
        sys.exit("Namecheap did not confirm the save.")
    print(f"Saved. Added {len(added)} record(s). SES should verify in 5-30 min.")


if __name__ == "__main__":
    main()
