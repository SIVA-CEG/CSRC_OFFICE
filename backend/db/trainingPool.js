const pg = require('pg');

// Own pool for the training schema. DATE columns come back as plain 'YYYY-MM-DD'
// strings for THIS pool only (does not affect the rest of the office backend).
module.exports = new pg.Pool({
  connectionString: process.env.TRAINING_DB_URL,
  options: '-c search_path=training,public',
  types: {
    getTypeParser: (oid, format) => (oid === 1082 ? (v) => v : pg.types.getTypeParser(oid, format)),
  },
});