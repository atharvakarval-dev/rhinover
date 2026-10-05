with open('/etc/nginx/sites-available/default', 'r') as f:
    config = f.read()

old_str = "location ~ ^/(login|register|forgot-password|reset-password|dashboard|onboarding|playground|verify-email)(/|$) {"
new_str = "location ~ ^/(login|register|forgot-password|reset-password|verify-email|companies|contacts|dashboard|deals|notes|nurture-queue|pipelines|settings|tasks|users|onboarding|playground)(/|$) {"
config = config.replace(old_str, new_str)

old_ref_str = 'if ($http_referer ~* "/(login|register|forgot-password|reset-password|dashboard|onboarding|playground|verify-email)") {'
new_ref_str = 'if ($http_referer ~* "/(login|register|forgot-password|reset-password|verify-email|companies|contacts|dashboard|deals|notes|nurture-queue|pipelines|settings|tasks|users|onboarding|playground)") {'
config = config.replace(old_ref_str, new_ref_str)

# Fallback just in case the referer string didn't have verify-email
old_ref_str2 = 'if ($http_referer ~* "/(login|register|forgot-password|reset-password|dashboard|onboarding|playground)") {'
config = config.replace(old_ref_str2, new_ref_str)

with open('/etc/nginx/sites-available/default', 'w') as f:
    f.write(config)
