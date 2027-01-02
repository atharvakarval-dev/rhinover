# Rhinover password recovery

The existing login page links to /forgot-password and /reset-password. The transactional email
service uses its configured provider; the deployment should explicitly select SMTP.

## Production configuration

Set these variables in the deployment's protected environment file (the EC2 workflow copies
~/shared/.env to backend/.env). Preserve all existing variables and never commit or log
credentials.

```dotenv
EMAIL_PROVIDER=smtp
EMAIL_FROM_EMAIL=support@rhinover.com
EMAIL_FROM_NAME=Rhinover
SMTP_HOST=smtpout.secureserver.net
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=support@rhinover.com
SMTP_PASS=<mailbox password from secret storage>
```

Run the database migrations before starting the new backend. Migration 1790997000000 adds
the reset attempt counter and session version; old unused password reset codes are invalidated.
The backend requires these columns to authenticate requests. Confirm migration success rather
than ignoring errors.

## Verification

- Verify SMTP authentication from the deployment host; use a dedicated test mailbox to check delivery.
- Request a code from the login screen. The response is deliberately generic for existing and
  nonexistent accounts.
- Codes expire after five minutes, are stored as hashes, and are single-use. A resend invalidates
  the previous code; requests have a 60-second cooldown and a five-per-hour account limit.
- Five incorrect code attempts invalidate the code. After a successful reset, existing JWTs
  are invalidated and the user must sign in again.
- Test expired and reused codes, old sessions, mismatching passwords and SMTP failure.
  Delivery failures are logged without returning SMTP details to the requester.
- No production reset email is sent by the unit tests. Provider deliverability and migrations
  require a deployment-host check.

