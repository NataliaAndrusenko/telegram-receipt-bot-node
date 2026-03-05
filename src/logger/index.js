function getTimestamp() {
  return new Date().toISOString();
}

function formatMessage(level, message, meta) {
  const base = `[${getTimestamp()}] [${level.toUpperCase()}] ${message}`;
  if (!meta) {
    return base;
  }
  try {
    return `${base} ${JSON.stringify(meta)}`;
  } catch {
    return base;
  }
}

function info(message, meta) {
  console.log(formatMessage('info', message, meta));
}

function error(message, meta) {
  console.error(formatMessage('error', message, meta));
}

module.exports = {
  info,
  error,
};

