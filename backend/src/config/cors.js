function getAllowedOrigins() {
  if (!process.env.CLIENT_URL) {
    return '*';
  }

  const origins = process.env.CLIENT_URL.split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return origins.length > 0 ? origins : '*';
}

module.exports = {
  getAllowedOrigins,
};
