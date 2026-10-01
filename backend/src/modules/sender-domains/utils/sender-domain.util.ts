export function normalizeDomain(domain: string): string {
  if (!domain) return '';

  let normalized = domain.trim().toLowerCase();

  if (normalized.includes('://')) {
    try {
      normalized = new URL(normalized).hostname;
    } catch {
      normalized = normalized.replace(/^https?:\/\//i, '').split(/[/?#]/)[0];
    }
  } else {
    normalized = normalized.split(/[/?#]/)[0];
  }

  return normalized.replace(/^www\./, '');
}

export function validateDomain(domain: string): string | null {
  if (!domain) return 'Domain cannot be empty.';
  if (domain.length > 253)
    return 'Domain exceeds maximum length of 253 characters.';

  const labels = domain.split('.');
  if (labels.length < 2) {
    return "Domain must include at least a name and TLD (e.g., 'example.com').";
  }

  const validLabel = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;

  for (const label of labels) {
    if (!validLabel.test(label)) {
      return 'Invalid domain name. Please check the format.';
    }
  }

  return null;
}
