import { DatabaseSync } from 'node:sqlite';

// Disposable classroom database, independent from the application database.
export function runLab(id, input, secure) {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE users(id INTEGER,username TEXT,email TEXT,password TEXT);
 INSERT INTO users VALUES(1,'diak','diak@example.test','demo123'),(2,'oktato','oktato@example.test','oktato-demo');
 CREATE TABLE items(id INTEGER,name TEXT,price INTEGER);
 INSERT INTO items VALUES(1,'Monitor',62000),(2,'Egér',6500),(3,'Billentyűzet',12000);
 CREATE TABLE comments(user_id INTEGER,text TEXT);
 CREATE TABLE data(id INTEGER,value TEXT); INSERT INTO data VALUES(1,'Alfa'),(2,'Béta');
 CREATE TABLE articles(id INTEGER,title TEXT); INSERT INTO articles VALUES(1,'SQLite alapok'),(2,'Webbiztonság'),(3,'SQL oktatás');
 CREATE TABLE orders(id INTEGER); INSERT INTO orders VALUES(1),(2),(3);
 CREATE TABLE profiles(id INTEGER,name TEXT); INSERT INTO profiles VALUES(1,'Minta diák');`);
    const a = String(input.a ?? '').slice(0, 200),
      b = String(input.b ?? '').slice(0, 200);
    let sql,
      params = [],
      write = false,
      after;
    switch (id) {
      case '1':
        sql = secure
          ? 'SELECT id, username, email FROM users WHERE username = ?'
          : "SELECT id, username, email FROM users WHERE username = '" +
            a +
            "'";
        if (secure) params = [a];
        break;
      case '2':
        sql =
          'SELECT id,name,price FROM items ORDER BY ' +
          (secure
            ? ['id', 'name', 'price'].includes(a)
              ? a
              : 'name'
            : a || 'name');
        break;
      case '3':
        write = true;
        after = 'SELECT * FROM comments';
        sql = secure
          ? 'INSERT INTO comments(user_id,text) VALUES (?,?)'
          : 'INSERT INTO comments(user_id,text) VALUES (' +
            a +
            ", '" +
            b +
            "')";
        if (secure) params = [Number(a), b];
        break;
      case '4':
        sql = secure
          ? 'SELECT * FROM data WHERE id = ?'
          : "SELECT * FROM data WHERE id = '" + a + "'";
        if (secure) params = [a];
        break;
      case '5':
        sql = secure
          ? 'SELECT id,title FROM articles WHERE title LIKE ?'
          : "SELECT id,title FROM articles WHERE title LIKE '%" + a + "%'";
        if (secure) params = ['%' + a + '%'];
        break;
      case '6': {
        write = true;
        after = 'SELECT * FROM orders';
        const ids = a
          .split(',')
          .map((x) => x.trim())
          .filter((x) => /^\d+$/.test(x))
          .map(Number);
        sql = secure
          ? 'DELETE FROM orders WHERE id IN (' +
            (ids.map(() => '?').join(',') || 'NULL') +
            ')'
          : 'DELETE FROM orders WHERE id IN (' + a + ')';
        if (secure) params = ids;
        break;
      }
      case '8':
        sql = 'SELECT * FROM profiles WHERE id = ?';
        params = [a];
        if (b === 'error')
          sql = 'SELECT missing_column FROM profiles WHERE id = ?';
        break;
      case 'login':
        sql = secure
          ? 'SELECT id,username FROM users WHERE username = ? AND password = ?'
          : "SELECT id,username FROM users WHERE username = '" +
            a +
            "' AND password = '" +
            b +
            "'";
        if (secure) params = [a, b];
        break;
      default:
        throw new Error('Ismeretlen példa');
    }
    try {
      const stmt = db.prepare(sql);
      let rows, changes;
      if (write) {
        changes = Number(stmt.run(...params).changes);
        rows = db.prepare(after).all();
      } else rows = stmt.all(...params);
      return {
        sql,
        params,
        rows,
        changes,
        authenticated: id === 'login' ? rows.length > 0 : undefined,
      };
    } catch (e) {
      return {
        sql,
        params,
        error: secure ? 'A művelet nem sikerült.' : e.message,
      };
    }
  } finally {
    db.close();
  }
}
