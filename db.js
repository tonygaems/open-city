const {DatabaseSync}=require('node:sqlite');
const MIGRATIONS=[
`CREATE TABLE accounts(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT UNIQUE NOT NULL,pass TEXT NOT NULL,recovery TEXT NOT NULL,created INTEGER NOT NULL);
CREATE TABLE characters(id INTEGER PRIMARY KEY AUTOINCREMENT,account_id INTEGER NOT NULL REFERENCES accounts(id),slot INTEGER NOT NULL CHECK(slot BETWEEN 0 AND 3),
 first TEXT NOT NULL,last TEXT NOT NULL,gender TEXT NOT NULL,look TEXT NOT NULL,cash INTEGER NOT NULL DEFAULT 500 CHECK(cash>=0),bank INTEGER NOT NULL DEFAULT 1000 CHECK(bank>=0),
 job TEXT NOT NULL DEFAULT 'civilian',xp INTEGER NOT NULL DEFAULT 0,hp REAL NOT NULL DEFAULT 100,x REAL NOT NULL DEFAULT 6,z REAL NOT NULL DEFAULT 2,a REAL NOT NULL DEFAULT 0,
 inventory TEXT NOT NULL DEFAULT '{}',vehicles TEXT NOT NULL DEFAULT '[]',properties TEXT NOT NULL DEFAULT '[]',stats TEXT NOT NULL DEFAULT '{"jobs":0}',UNIQUE(account_id,slot));`,
`ALTER TABLE accounts ADD COLUMN role TEXT NOT NULL DEFAULT 'player';
CREATE TABLE bans(account_id INTEGER PRIMARY KEY,reason TEXT,by_admin INTEGER,at INTEGER);
CREATE TABLE admin_log(id INTEGER PRIMARY KEY AUTOINCREMENT,admin INTEGER,action TEXT,data TEXT,at INTEGER);
CREATE TABLE vehicles(id INTEGER PRIMARY KEY AUTOINCREMENT,type INTEGER,color INTEGER,x REAL,z REAL,a REAL,resource TEXT);
CREATE TABLE resources(name TEXT PRIMARY KEY,version TEXT,data TEXT,enabled INTEGER NOT NULL DEFAULT 0);
CREATE TABLE factions(character_id INTEGER PRIMARY KEY,faction TEXT,rank INTEGER);
CREATE TABLE world(id INTEGER PRIMARY KEY CHECK(id=1),hour REAL,rain INTEGER,at INTEGER);
INSERT INTO world VALUES(1,10,0,0);`];
module.exports=file=>{const db=new DatabaseSync(file);db.exec('PRAGMA journal_mode=WAL;PRAGMA foreign_keys=ON;CREATE TABLE IF NOT EXISTS migrations(id INTEGER PRIMARY KEY)');
 MIGRATIONS.forEach((sql,i)=>{if(!db.prepare('SELECT 1 FROM migrations WHERE id=?').get(i)){db.exec('BEGIN');db.exec(sql);db.prepare('INSERT INTO migrations VALUES(?)').run(i);db.exec('COMMIT')}});return db};
