const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

class ClipDatabase {
  constructor(userDataPath) {
    this.userDataPath = userDataPath;
    this.dbPath = path.join(userDataPath, 'clipintelli.db');
    this.db = null;
    this.ready = false;
  }

  async initialize() {
    const SQL = await initSqlJs();

    if (fs.existsSync(this.dbPath)) {
      const buffer = fs.readFileSync(this.dbPath);
      this.db = new SQL.Database(buffer);
    } else {
      this.db = new SQL.Database();
    }

    this.init();
    this.migrateFromElectronStore();
    this.ready = true;
    return this;
  }

  init() {
    this.db.run(`
      CREATE TABLE IF NOT EXISTS clipboard_items (
        id TEXT PRIMARY KEY,
        content TEXT,
        type TEXT NOT NULL,
        data TEXT,
        timestamp INTEGER NOT NULL,
        expires_at INTEGER,
        frequency INTEGER DEFAULT 1,
        pinned INTEGER DEFAULT 0
      )
    `);

    this.db.run(`CREATE INDEX IF NOT EXISTS idx_timestamp ON clipboard_items(timestamp DESC)`);
    this.db.run(`CREATE INDEX IF NOT EXISTS idx_type ON clipboard_items(type)`);
    this.db.run(`CREATE INDEX IF NOT EXISTS idx_pinned ON clipboard_items(pinned)`);
    this.db.run(`CREATE INDEX IF NOT EXISTS idx_frequency ON clipboard_items(frequency DESC)`);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS images (
        item_id TEXT PRIMARY KEY,
        data_url TEXT NOT NULL,
        width INTEGER,
        height INTEGER,
        FOREIGN KEY (item_id) REFERENCES clipboard_items(id) ON DELETE CASCADE
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      )
    `);

    this.db.run(`PRAGMA foreign_keys = ON`);
    this.save();
  }

  migrateFromElectronStore() {
    const jsonPath = path.join(this.userDataPath, 'clipintelli-data.json');
    if (!fs.existsSync(jsonPath)) return;

    try {
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      console.log('[Database] Migrating from electron-store...');

      const items = data.clipboardHistory || [];
      const settings = data.settings || {};

      for (const item of items) {
        const isImage = item.type === 'image';
        const dataJson = isImage ? null : (item.data ? JSON.stringify(item.data) : null);

        this.db.run(
          `INSERT OR IGNORE INTO clipboard_items (id, content, type, data, timestamp, expires_at, frequency, pinned)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.id,
            item.content || null,
            item.type,
            dataJson,
            item.timestamp,
            item.expiresAt || null,
            item.frequency || 1,
            item.pinned ? 1 : 0
          ]
        );

        if (isImage && item.data?.dataUrl) {
          this.db.run(
            `INSERT OR IGNORE INTO images (item_id, data_url, width, height) VALUES (?, ?, ?, ?)`,
            [item.id, item.data.dataUrl, item.data.width, item.data.height]
          );
        }
      }

      for (const [key, value] of Object.entries(settings)) {
        this.db.run(
          `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
          [key, JSON.stringify(value)]
        );
      }

      this.save();
      fs.renameSync(jsonPath, jsonPath + '.backup');
      console.log(`[Database] Migrated ${items.length} items, backup saved`);
    } catch (err) {
      console.error('[Database] Migration error:', err);
    }
  }

  save() {
    const data = this.db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(this.dbPath, buffer);
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // ITEMS CRUD
  // ═══════════════════════════════════════════════════════════════════════════════

  addItem(item) {
    const isImage = item.type === 'image';

    this.db.run(
      `INSERT OR REPLACE INTO clipboard_items (id, content, type, data, timestamp, expires_at, frequency, pinned)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        item.content || null,
        item.type,
        isImage ? null : (item.data ? JSON.stringify(item.data) : null),
        item.timestamp,
        item.expiresAt || null,
        item.frequency || 1,
        item.pinned ? 1 : 0
      ]
    );

    if (isImage && item.data?.dataUrl) {
      this.saveImage(item.id, item.data.dataUrl, item.data.width, item.data.height);
    }

    this.save();
  }

  getItems(limit = 500) {
    const stmt = this.db.prepare(`
      SELECT * FROM clipboard_items
      ORDER BY pinned DESC, timestamp DESC
      LIMIT ?
    `);
    stmt.bind([limit]);

    const items = [];
    while (stmt.step()) {
      items.push(this._rowToItem(stmt.getAsObject()));
    }
    stmt.free();
    return items;
  }

  getFrequent(limit = 30) {
    const stmt = this.db.prepare(`
      SELECT * FROM clipboard_items
      WHERE frequency > 2
      ORDER BY frequency DESC
      LIMIT ?
    `);
    stmt.bind([limit]);

    const items = [];
    while (stmt.step()) {
      items.push(this._rowToItem(stmt.getAsObject()));
    }
    stmt.free();
    return items;
  }

  getByType(type) {
    const stmt = this.db.prepare(`
      SELECT * FROM clipboard_items
      WHERE type = ?
      ORDER BY timestamp DESC
    `);
    stmt.bind([type]);

    const items = [];
    while (stmt.step()) {
      items.push(this._rowToItem(stmt.getAsObject()));
    }
    stmt.free();
    return items;
  }

  getItem(id) {
    const stmt = this.db.prepare(`SELECT * FROM clipboard_items WHERE id = ?`);
    stmt.bind([id]);

    let item = null;
    if (stmt.step()) {
      item = this._rowToItem(stmt.getAsObject());
    }
    stmt.free();
    return item;
  }

  updateItem(id, updates) {
    const item = this.getItem(id);
    if (!item) return null;

    const newData = { ...item, ...updates };

    this.db.run(
      `UPDATE clipboard_items
       SET content = ?, type = ?, data = ?, timestamp = ?, expires_at = ?, frequency = ?, pinned = ?
       WHERE id = ?`,
      [
        newData.content || null,
        newData.type,
        newData.type === 'image' ? null : (newData.data ? JSON.stringify(newData.data) : null),
        newData.timestamp,
        newData.expiresAt || null,
        newData.frequency || 1,
        newData.pinned ? 1 : 0,
        id
      ]
    );

    this.save();
    return this.getItem(id);
  }

  deleteItem(id) {
    this.db.run(`DELETE FROM images WHERE item_id = ?`, [id]);
    this.db.run(`DELETE FROM clipboard_items WHERE id = ?`, [id]);
    this.save();
    return true;
  }

  togglePin(id) {
    this.db.run(`UPDATE clipboard_items SET pinned = NOT pinned WHERE id = ?`, [id]);
    this.save();
    const item = this.getItem(id);
    return item ? item.pinned : false;
  }

  incrementFrequency(contentHash) {
    const stmt = this.db.prepare(`
      SELECT frequency FROM clipboard_items
      WHERE substr(content, 1, 100) = ?
      ORDER BY timestamp DESC LIMIT 1
    `);
    stmt.bind([contentHash]);

    let freq = 1;
    if (stmt.step()) {
      freq = stmt.getAsObject().frequency + 1;
    }
    stmt.free();
    return freq;
  }

  clearAll() {
    this.db.run(`DELETE FROM images`);
    this.db.run(`DELETE FROM clipboard_items`);
    this.save();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // IMAGES
  // ═══════════════════════════════════════════════════════════════════════════════

  saveImage(itemId, dataUrl, width, height) {
    this.db.run(
      `INSERT OR REPLACE INTO images (item_id, data_url, width, height) VALUES (?, ?, ?, ?)`,
      [itemId, dataUrl, width, height]
    );
    this.save();
  }

  getImage(itemId) {
    const stmt = this.db.prepare(`SELECT * FROM images WHERE item_id = ?`);
    stmt.bind([itemId]);

    let image = null;
    if (stmt.step()) {
      image = stmt.getAsObject();
    }
    stmt.free();
    return image;
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // SETTINGS
  // ═══════════════════════════════════════════════════════════════════════════════

  getSetting(key, defaultValue = null) {
    const stmt = this.db.prepare(`SELECT value FROM settings WHERE key = ?`);
    stmt.bind([key]);

    let value = defaultValue;
    if (stmt.step()) {
      try {
        value = JSON.parse(stmt.getAsObject().value);
      } catch {
        value = stmt.getAsObject().value;
      }
    }
    stmt.free();
    return value;
  }

  setSetting(key, value) {
    this.db.run(
      `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
      [key, JSON.stringify(value)]
    );
    this.save();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // CLEANUP
  // ═══════════════════════════════════════════════════════════════════════════════

  cleanExpired() {
    const now = Date.now();
    this.db.run(
      `DELETE FROM clipboard_items WHERE pinned = 0 AND expires_at IS NOT NULL AND expires_at < ?`,
      [now]
    );
    this.save();
    return this.db.getRowsModified();
  }

  getCount() {
    const stmt = this.db.prepare(`SELECT COUNT(*) as count FROM clipboard_items`);
    stmt.step();
    const count = stmt.getAsObject().count;
    stmt.free();
    return count;
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════════════════════════════════════

  _rowToItem(row) {
    const item = {
      id: row.id,
      content: row.content,
      type: row.type,
      data: row.data ? JSON.parse(row.data) : {},
      timestamp: row.timestamp,
      expiresAt: row.expires_at,
      frequency: row.frequency,
      pinned: row.pinned === 1
    };

    if (row.type === 'image') {
      const img = this.getImage(row.id);
      if (img) {
        item.data = {
          dataUrl: img.data_url,
          width: img.width,
          height: img.height
        };
      }
    }

    return item;
  }

  close() {
    if (this.db) {
      this.save();
      this.db.close();
    }
  }
}

module.exports = ClipDatabase;
