const ALLOWED_EMAIL_DOMAIN = 'hbplus.fit';

function isAllowedEmailDomain(email) {
  if (typeof email !== 'string') {
    return false;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const atIndex = normalizedEmail.lastIndexOf('@');

  return (
    atIndex > 0 &&
    normalizedEmail.indexOf('@') === atIndex &&
    !/\s/.test(normalizedEmail) &&
    normalizedEmail.slice(atIndex + 1) === ALLOWED_EMAIL_DOMAIN
  );
}

module.exports = isAllowedEmailDomain;
