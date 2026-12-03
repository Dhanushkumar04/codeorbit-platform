// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import {
  executeSqlForSession,
  getDatabaseSchema,
  getOrCreateSessionDb,
  resetSessionDatabase,
} from '@/lib/sql/sessionManager';
import { GET as getSchemaRoute } from '@/app/api/sql/schema/route';
import { POST as executeSqlRoute } from '@/app/api/sql/execute/route';
import { POST as resetSqlRoute } from '@/app/api/sql/reset/route';

describe('SQLite Session Engine & API', () => {
  it('initializes all 5 sample tables with realistic records', () => {
    const db = getOrCreateSessionDb('test-session-init');
    const schema = getDatabaseSchema(db);
    const names = schema.map((t) => t.name);
    expect(names).toEqual([
      'customers',
      'departments',
      'employees',
      'orders',
      'products',
    ]);
    expect(schema.find((t) => t.name === 'employees')?.rowCount).toBe(8);
  });

  it('supports SELECT, JOIN, GROUP BY, HAVING, aggregates, and subqueries', () => {
    const res = executeSqlForSession(
      'test-session-queries',
      `SELECT d.name AS dept, COUNT(e.employee_id) AS cnt
       FROM departments d
       LEFT JOIN employees e ON d.department_id = e.department_id
       GROUP BY d.department_id, d.name
       HAVING COUNT(e.employee_id) >= 1
       ORDER BY cnt DESC;

       SELECT name, price FROM products
       WHERE price > (SELECT AVG(price) FROM products);`
    );

    expect(res.results).toHaveLength(2);
    expect(res.results[0].kind).toBe('QUERY');
    expect(res.results[0].rowCount).toBe(5);
    expect(res.results[1].rowCount).toBeGreaterThan(0);
  });

  it('supports CREATE TABLE, INSERT, UPDATE, DELETE, and refreshes schema', () => {
    const sid = 'test-session-dml';
    resetSessionDatabase(sid);

    const res = executeSqlForSession(
      sid,
      `CREATE TABLE temp_notes (id INTEGER PRIMARY KEY, body TEXT);
       INSERT INTO temp_notes VALUES (1, 'hello'), (2, 'world');
       UPDATE temp_notes SET body = 'updated' WHERE id = 1;
       DELETE FROM temp_notes WHERE id = 2;
       SELECT * FROM temp_notes;`
    );

    expect(res.results).toHaveLength(5);
    expect(res.results[1].changes).toBe(2);
    expect(res.results[2].changes).toBe(1);
    expect(res.results[3].changes).toBe(1);
    expect(res.results[4].rows).toEqual([{ id: 1, body: 'updated' }]);
    expect(res.schema.some((t) => t.name === 'temp_notes')).toBe(true);
  });

  it('handles empty result sets and invalid SQL cleanly', () => {
    const sid = 'test-session-errors';
    const empty = executeSqlForSession(
      sid,
      'SELECT * FROM employees WHERE employee_id = -999;'
    );
    expect(empty.results[0].rowCount).toBe(0);
    expect(empty.results[0].rows).toEqual([]);

    expect(() =>
      executeSqlForSession(sid, 'SELECT * FROM nonexistent_table;')
    ).toThrow(/no such table/i);
  });

  it('isolates database state across separate sessions and supports reset', () => {
    const sidA = 'session-alpha-001';
    const sidB = 'session-beta-002';
    resetSessionDatabase(sidA);
    resetSessionDatabase(sidB);

    executeSqlForSession(
      sidA,
      "CREATE TABLE secret_a (id INTEGER PRIMARY KEY); INSERT INTO secret_a VALUES (1);"
    );

    const schemaA = getDatabaseSchema(getOrCreateSessionDb(sidA));
    const schemaB = getDatabaseSchema(getOrCreateSessionDb(sidB));
    expect(schemaA.some((t) => t.name === 'secret_a')).toBe(true);
    expect(schemaB.some((t) => t.name === 'secret_a')).toBe(false);

    const afterReset = resetSessionDatabase(sidA);
    expect(afterReset.some((t) => t.name === 'secret_a')).toBe(false);
  });

  it('blocks dangerous SQL statements and oversized requests', async () => {
    const blockedReq = new NextRequest('http://localhost/api/sql/execute', {
      method: 'POST',
      headers: { 'x-sql-session': 'sec-session-01' },
      body: JSON.stringify({ sql: "ATTACH DATABASE '/tmp/x.db' AS x;" }),
    });
    const blockedRes = await executeSqlRoute(blockedReq);
    expect(blockedRes.status).toBe(400);

    const pragmaReq = new NextRequest('http://localhost/api/sql/execute', {
      method: 'POST',
      headers: { 'x-sql-session': 'sec-session-01' },
      body: JSON.stringify({ sql: 'PRAGMA table_info(employees);' }),
    });
    const pragmaRes = await executeSqlRoute(pragmaReq);
    expect(pragmaRes.status).toBe(400);

    const bigReq = new NextRequest('http://localhost/api/sql/execute', {
      method: 'POST',
      headers: { 'x-sql-session': 'sec-session-01' },
      body: JSON.stringify({ sql: 'A'.repeat(21_000) }),
    });
    const bigRes = await executeSqlRoute(bigReq);
    expect(bigRes.status).toBe(400);
  });

  it('serves /api/sql/schema, /api/sql/execute, and /api/sql/reset end-to-end', async () => {
    const schemaRes = await getSchemaRoute(
      new NextRequest('http://localhost/api/sql/schema', {
        headers: { 'x-sql-session': 'e2e-session-01' },
      })
    );
    expect(schemaRes.status).toBe(200);
    const schemaJson = await schemaRes.json();
    expect(schemaJson.tables).toHaveLength(5);

    const execRes = await executeSqlRoute(
      new NextRequest('http://localhost/api/sql/execute', {
        method: 'POST',
        headers: { 'x-sql-session': 'e2e-session-01' },
        body: JSON.stringify({
          sql: 'SELECT COUNT(*) AS total FROM employees;',
        }),
      })
    );
    expect(execRes.status).toBe(200);
    const execJson = await execRes.json();
    expect(execJson.results[0].rows[0].total).toBe(8);

    const resetRes = await resetSqlRoute(
      new NextRequest('http://localhost/api/sql/reset', {
        method: 'POST',
        headers: { 'x-sql-session': 'e2e-session-01' },
      })
    );
    expect(resetRes.status).toBe(200);
  });
});
