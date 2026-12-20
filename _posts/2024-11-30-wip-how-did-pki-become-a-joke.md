---
title: "How did PKI become a joke?"
date: "2024-11-30 09:48:06 +0000"
last_modified_at: 2026-12-19
description: "A certificate renewal on a NAS should take one public file in each direction. What a CSR proves, what key attestation adds, and how to handle a failed appliance."
render_with_liquid: false
redirect_from:
  - /wip-how-did-pki-become-a-joke/
references:
  - rfc5280
  - rfc2986
  - cabf-baseline
---
## tl;dr

Ask a NAS for a certificate signing request and you might get the private key along with it.

I have a perfectly good place to keep the private key for my NAS. It's the NAS.

## Terms

PKI stands for *public key infrastructure*. Here's the bit of infrastructure I want when I put a certificate on the web interface of a box in my closet.

The box generates a key pair. It puts the public key and the name I'd like certified in a certificate signing request (CSR) and signs the request with the private key. A certificate authority (CA) checks the signature, checks my authority to use the name and issues a certificate binding the name to the public key.

I can carry both the request and the resulting certificate between the box and the CA on my laptop. Neither file needs to be secret. Neither file needs to give my laptop the ability to impersonate the box.

## The beef

I used to tell people that if the setup page had a field for uploading a private key, the vendor had done PKI wrong. That's a lousy test. I might be moving an existing service onto a load balancer that terminates TLS. An import button comes in handy.

Here's a better test. **Can I renew the certificate without ever being in possession of the private key?**

On a box with a non-exportable key, I can give the person who manages DNS the job of renewing the certificate. I don't have to give them a copy of the server's credentials to do it. That's a useful division of labor even if both people are me.

## The culprits

In the Synology workflow I wrote about in 2024, the key came back *alongside* the CSR. That's an important correction to my original notes. The [PKCS #10 request format](https://www.rfc-editor.org/rfc/rfc2986.html#section-4) has no field for a private key. Downloading the bundle puts a copy of the secret on the administrator's laptop. If I back up my Downloads folder, I get another copy.

On my UniFi gear I wanted to go a step further. Say I own twenty access points. When I retire number seven, I'd like to revoke number seven's credential and leave the other nineteen alone. A factory credential could help identify a device at enrollment. Only I can tell you which nineteen still belong on my network.

<span id="the-heros"></span>

## Two things worth copying

[Let's Encrypt](https://letsencrypt.org/how-it-works/) gets the division of labor right. The ACME client handles the site's key and sends a signed request to the CA. Where I run that client matters. A central renewal server that generates every key and pushes them out to my appliances now has access to every one of those keys.

[YubiKey PIV attestation](https://docs.yubico.com/hardware/oid/oid-piv-arc.html) answers a different question. Was this particular key generated on the token? I can check the attestation against a root I trust and compare the attested public key with the one in the request. A perfectly good CSR signed with a key I imported yesterday would pass the ordinary signature check.

<span id="the-anti-heros"></span>

## Where the pieces don't quite fit

Apple's [Secure Enclave API](https://developer.apple.com/documentation/security/protecting-keys-with-the-secure-enclave) lets an application generate a P-256 key and sign with it without reading out the private key. I got the curve name wrong in the original draft. It's P-256 (secp256r1).

Now try to use that key with an application whose only configuration option is a path to a PEM file containing the private key. What filename do I give it? The application needs a way to ask the key to sign. Adding another file format to the import dialog won't help.

## Recommendations

Give the box a list of pending requests. Show the names, the creation date and a fingerprint of each public key. When I upload the signed certificate, match it to the pending key and check the names and chain before switching over. Keep the old certificate available until the new configuration works.

### Internal use only certificates

My first pass at this proposed an “internal use only” flag, a realm and a purpose like `com.splunk.indexer.forward`. Consider what happens when a client ignores all three. If it trusts the issuer and accepts the server name, my carefully labeled internal certificate may still work there.

I'd start with the forwarding agent. Give it a dedicated trust store for the organization, an expected server name and a policy for which certificates it accepts. If I need a private extension, I have to decide what an older client should do. Under [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280.html#section-4.2), an unrecognized critical extension causes rejection. That's a deployment decision I have to make before issuing the first certificate.

### Key generation indicators

I'd like a CA that advertises hardware-backed keys to say what evidence it verified at issuance. Copying a checkbox from the request into the certificate tells me what the applicant wanted me to believe.

The same problem sank another idea in my notes. I wanted an inspection proxy to show the browser the original site's certificate. That would be useful disclosure. The proxy can copy a public certificate just as easily as I can. Seeing it doesn't establish who is at the other end of the proxy's connection.

The last test I'd put in the appliance manual is the one that usually gets me an argument about backups. **What happens when the NAS dies?**

For the web interface, generate a fresh key on the replacement, authorize the name again, install the new certificate and revoke the old one. If the box also held the only key that can decrypt my disks, I have an entirely different recovery problem. I'd like to know how to recover my data before the box dies. I can live without a backup of the key that served the login page.
