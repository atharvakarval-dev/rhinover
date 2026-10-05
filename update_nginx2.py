import re

with open('/etc/nginx/sites-available/default', 'r') as f:
    config = f.read()

# The new regex covering all frontend routes
new_regex = "login|register|forgot-password|reset-password|verify-email|companies|contacts|dashboard|deals|notes|nurture-queue|pipelines|settings|tasks|users|onboarding|playground"

# 1. Update the location block for the main routes
# It looks like: location ~ ^/(...)(/|$) {
config = re.sub(
    r'location ~ \^/\([^\)]+\)\(/\$\) \{',
    f'location ~ ^/({new_regex})(/|$) {{',
    config
)

# 2. Update the referer check in /_next/
# It looks like: if ($http_referer ~* "/(...)") {
config = re.sub(
    r'if \(\$http_referer ~\* "/\([^\)]+\)"\) \{',
    f'if ($http_referer ~* "/({new_regex})") {{',
    config
)

with open('/etc/nginx/sites-available/default', 'w') as f:
    f.write(config)

