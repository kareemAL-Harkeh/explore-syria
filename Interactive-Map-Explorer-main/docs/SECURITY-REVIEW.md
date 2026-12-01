# Security notes after the first and second improvement passes

## Implemented

- Security response headers and a production Content Security Policy.
- Image URL fallback helpers reject executable schemes such as `javascript:` and `data:`.
- API failures on city, hotel and car-rental queries are surfaced instead of silently becoming empty data arrays.
- Browser JWTs are now issued only in an HttpOnly cookie; the login response no longer returns the JWT and the client no longer reads it from localStorage.
- Cookie-authenticated state-changing requests require the double-submit `XSRF-TOKEN` / `X-XSRF-TOKEN` pair.
- JWT cookie extraction still validates issuer, audience, signature, lifetime, current user existence, current role and lockout state.
- Post-image uploads validate JPEG/PNG/WebP signatures, enforce a 5 MB limit and generate server-side file names.
- Post reports are limited to one per reporter/post and are reviewed through Admin-only endpoints.

## Remaining before public production launch

- Run the backend and frontend test suites in an environment with the .NET 10 SDK and npm dependencies installed.
- Add integration tests for cookie login/logout, CSRF rejection, role changes, follows, report review and upload validation.
- For ephemeral/container/serverless deployments, move uploads from local `wwwroot` to persistent volume/object storage.
- Review CSP and exact CORS origins against the deployed domains. The supported topology is same-origin SPA/API or a same-origin development proxy. Any separately hosted frontend needs a shared-domain CSRF cookie/token design and explicit CORS configuration before deployment.
- Consider malware scanning and image re-encoding before storing user uploads at scale.
- Add rate limiting to follow/report/upload endpoints if usage patterns require it.
