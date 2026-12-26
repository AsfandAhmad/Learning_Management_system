export const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

// MySQL coerces "12abc" to 12, so ids are checked before they reach a query.
const isId = (value) => /^[1-9]\d{0,9}$/.test(String(value));

// For ids inherited from a parent router; use with router.use().
export const requireNumericParams = (...names) => (req, res, next) => {
  const invalid = names.find((name) => req.params[name] !== undefined && !isId(req.params[name]));
  if (invalid) return res.status(400).json({ message: `Invalid ${invalid}` });
  next();
};

// For ids declared on the router's own routes; use with router.param().
export const numericParam = (req, res, next, value, name) => {
  if (!isId(value)) return res.status(400).json({ message: `Invalid ${name}` });
  next();
};

// Reads Title or title from a body. Returns undefined when neither was sent.
export const readField = (body, name) => {
  if (!body) return undefined;
  if (body[name] !== undefined) return body[name];
  const camel = /^[A-Z]+$/.test(name) ? name.toLowerCase() : name[0].toLowerCase() + name.slice(1);
  return body[camel];
};

// Reads a text filter from a query string; repeated or nested parameters are ignored.
export const queryText = (value) => (typeof value === "string" ? value.trim() : "");

// Search text for LIKE, with its wildcards taken literally.
export const likePattern = (search) => `%${search.replace(/[\\%_]/g, "\\$&")}%`;

export const parseText = (value, label, { max, required = false } = {}) => {
  if (value === undefined) return undefined;
  const text = value === null ? "" : value;
  if (typeof text !== "string") throw badRequest(`${label} must be text`);
  if (!text.trim()) {
    if (required) throw badRequest(`${label} is required`);
    return null;
  }
  if (max && text.trim().length > max) throw badRequest(`${label} must be at most ${max} characters`);
  return text.trim();
};

export const parseInteger = (value, label, { min = 0 } = {}) => {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const number = typeof value === "boolean" ? NaN : Number(value);
  if (!Number.isInteger(number) || number < min || number > 2147483647) {
    throw badRequest(`${label} must be a whole number of at least ${min}`);
  }
  return number;
};

export const parseChoice = (value, label, options) => {
  if (value === undefined || value === null || value === "") return undefined;
  if (!options.includes(value)) throw badRequest(`${label} must be one of: ${options.join(", ")}`);
  return value;
};

// Links are rendered as href/src in the client, so only web links and our own uploads are allowed.
export const parseUrl = (value, label) => {
  const url = parseText(value, label, { max: 255 });
  if (url && /(^|[\\/])(\.|%2e){2}([\\/]|%2f|%5c|$)/i.test(url)) throw badRequest(`${label} is not a valid link`);
  if (url && !/^https?:\/\//i.test(url) && !/^\/uploads\/(videos|documents|thumbnails)\//.test(url)) {
    throw badRequest(`${label} must start with http:// or https://`);
  }
  return url;
};
