// Escape user input before putting it into a RegExp, so characters like ".*(" are
// matched literally and a crafted pattern cannot hang the database (ReDoS).
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Cap the length of search text so a huge string cannot be used to slow down queries.
const cleanSearch = (value, maxLength = 100) => String(value).trim().slice(0, maxLength);

const OBJECT_ID = /^[a-f\d]{24}$/i;
const isObjectId = (value) => typeof value === 'string' && OBJECT_ID.test(value);

module.exports = { escapeRegex, cleanSearch, isObjectId };
