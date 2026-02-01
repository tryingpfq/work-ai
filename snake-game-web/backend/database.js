const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.sqlite');

let db = null;

// 初始化数据库
async function initDatabase() {
    const SQL = await initSqlJs();
    
    // 如果数据库文件存在，加载它
    if (fs.existsSync(DB_PATH)) {
        const buffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(buffer);
    } else {
        db = new SQL.Database();
    }

    // 创建表
    createTables();
    
    console.log('数据库初始化完成');
    return db;
}

// 创建数据库表
function createTables() {
    // 用户表
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            last_login DATETIME
        )
    `);

    // 游戏记录表
    db.run(`
        CREATE TABLE IF NOT EXISTS game_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            score INTEGER NOT NULL,
            duration INTEGER NOT NULL,
            played_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    // 创建索引以提高查询性能
    db.run(`CREATE INDEX IF NOT EXISTS idx_game_records_user_id ON game_records(user_id)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_game_records_score ON game_records(score DESC)`);
    db.run(`CREATE INDEX IF NOT EXISTS idx_game_records_played_at ON game_records(played_at DESC)`);

    saveDatabase();
}

// 保存数据库到文件
function saveDatabase() {
    if (db) {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(DB_PATH, buffer);
    }
}

// 获取数据库实例
function getDB() {
    return db;
}

// 执行查询并返回所有结果
function query(sql, params = []) {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const results = [];
    while (stmt.step()) {
        results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
}

// 执行单条查询
function queryOne(sql, params = []) {
    const results = query(sql, params);
    return results.length > 0 ? results[0] : null;
}

// 执行插入/更新/删除操作
function run(sql, params = []) {
    db.run(sql, params);
    saveDatabase();
    return db.getRowsModified();
}

// 获取最后插入的ID
function lastInsertId() {
    const result = queryOne('SELECT last_insert_rowid() as id');
    return result ? result.id : null;
}

module.exports = {
    initDatabase,
    getDB,
    query,
    queryOne,
    run,
    lastInsertId,
    saveDatabase
};
