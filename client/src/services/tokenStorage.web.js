let sessionToken = null;

export async function getToken() {
  return sessionToken;
}

export async function saveToken(token) {
  sessionToken = token;
}

export async function clearToken() {
  sessionToken = null;
}
