/*
our functions
    Create DB creates our beatiful database.
    Reset DB resets the database.
    Remove USER
    Add USER
    Fill keys.


*/
// Static import of libraries to manipulate Database
import Database from 'better-sqlite3';

interface User {
    id: number;
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    phone: string | null;
}

interface Certificate {
    id: number;
    username: string; // Now a string
    certificate_key: string;
}

export class DataBasic {
    private db: Database.Database;

    constructor() {
        this.db = new Database('users.db');
        // Critical: Enable foreign keys for ON DELETE CASCADE to work
        this.db.exec("PRAGMA foreign_keys = ON;");
        this.init();
    }

    private init() {
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name TEXT NOT NULL,
                last_name TEXT NOT NULL,
                username TEXT NOT NULL UNIQUE, -- The Parent Key
                email TEXT UNIQUE NOT NULL,
                phone TEXT
            );

            CREATE TABLE IF NOT EXISTS certificates (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL, -- Changed from user_id (number) to username (text)
                certificate_key TEXT NOT NULL,
                -- Link it to the username column instead of id
                FOREIGN KEY (username) REFERENCES users (username) ON DELETE CASCADE
            );
        `);
    }

    // --- User Methods ---

    addUser(first: string, last: string, username: string, email: string, phone: string | null = null) {
        const stmt = this.db.prepare(`
            INSERT INTO users (first_name, last_name, username, email, phone) 
            VALUES (?, ?, ?, ?)
        `);
        return stmt.run(first, last, username ,email, phone); // Returns info including the new ID
    }

    getUser(identifier: string | number): User | undefined {
        // Search by ID (number) or Email (string)
        const column = typeof identifier === 'number' ? 'id' : 'username';
        const stmt = this.db.prepare(`SELECT * FROM users WHERE ${column} = ?`);
        return stmt.get(identifier) as User | undefined;
    }

    // --- Certificate Methods ---

        addCertificate(username: string, certKey: string) {
                const stmt = this.db.prepare(`
                    INSERT INTO certificates (username, certificate_key) 
                    VALUES (?, ?)
                `);
                stmt.run(username, certKey);
            }

        // Get all certificates by searching the username string
        getUserCertificates(username: string): Certificate[] {
            const stmt = this.db.prepare('SELECT * FROM certificates WHERE username = ?');
            return stmt.all(username) as Certificate[];
        }

    // --- Cleanup ---

    clearAll() {
        this.db.exec('DELETE FROM users');
        this.db.exec("DELETE FROM sqlite_sequence WHERE name='users'");
        this.db.exec("DELETE FROM sqlite_sequence WHERE name='certificates'");
    }
    // -- Placeholders --
    addExamples() {
        // FirstNAME LASTNAME USERNAME EMAIL PHONE
        this.addUser("Jacob", 'Steinz', 'steinzJ',"placeholder.co","911")
        this.addCertificate("steinzJ","CERT-STEINZ")
    }
}