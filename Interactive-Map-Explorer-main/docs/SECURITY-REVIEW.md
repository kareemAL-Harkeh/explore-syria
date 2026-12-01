# Security notes after the first improvement pass

## Implemented in this patch

- Added `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy` response headers.
- Added a production Content Security Policy that permits the current external font, image and map-tile hosts while disallowing inline scripts and plugin objects.
- Image URL fallback helpers reject executable schemes such as `javascript:` and `data:`.
- API failures on city, hotel and car-rental queries are no longer converted to empty data arrays.

## Still required before public production launch

- The current frontend stores JWTs in `localStorage`. This is readable by JavaScript running on the same origin, so a successful XSS attack could steal the token. The client-side role decoded from a JWT is only a UI convenience; all authorization must remain enforced by the API.
- Plan a complete migration to `HttpOnly; Secure; SameSite` cookies. This must include cookie issuance/clearing, JWT bearer extraction from the cookie, CSRF protection for state-changing requests, CORS/credentials alignment, frontend session hydration through `/auth/me`, and integration tests. Do not merely set a cookie while continuing to return and store the bearer token in localStorage.
- Review upload validation and storage when image uploads are implemented: content-type sniffing, file size limits, generated file names, malware scanning where appropriate, and non-executable storage.
- Add authorization tests for Admin, Influencer, ordinary User, and resource ownership.
- Review CSP against the deployed API/CDN origins before enabling production deployment. The current policy allows HTTPS connections and images; tighten it to exact origins when deployment domains are known.
