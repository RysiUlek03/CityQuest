import * as SQLite from 'expo-sqlite';
import { Quest } from '../../domain/entities/Quest';
import { IQuestRepository } from '../../domain/repositories/IQuestRepository';

interface QuestRow {
  id: string;
  title: string;
  description: string;
  category: Quest['category'];
  latitude: number;
  longitude: number;
  xp: number;
  discovered: number;
}

const INITIAL_QUESTS: Omit<Quest, 'discovered'>[] = [
  {
    id: 'neptune-fountain',
    title: 'Tajemnica Neptuna',
    description:
      'Poznaj historię fontanny, która od wieków strzeże Długiego Targu.',
    category: 'history',
    coordinates: { latitude: 54.348, longitude: 18.6538 },
    xp: 120,
  },
  {
    id: 'st-marys-church',
    title: 'Cień Bazyliki Mariackiej',
    description:
      'Odkryj opowieść o jednym z największych ceglanych kościołów Europy.',
    category: 'history',
    coordinates: { latitude: 54.3492, longitude: 18.6534 },
    xp: 180,
  },
  {
    id: 'world-war-two-museum',
    title: 'Ślady historii',
    description:
      'Odszukaj ślady przeszłości w pobliżu Muzeum II Wojny Światowej.',
    category: 'culture',
    coordinates: { latitude: 54.358, longitude: 18.6565 },
    xp: 200,
  },
  {
    id: 'european-solidarity-centre',
    title: 'Iskra solidarności',
    description:
      'Poznaj miejsce, które stało się symbolem pokojowych przemian.',
    category: 'landmark',
    coordinates: { latitude: 54.3614, longitude: 18.6509 },
    xp: 160,
  },
];

export class SqliteQuestRepository implements IQuestRepository {
  private dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

  private async getDb(): Promise<SQLite.SQLiteDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = (async () => {
        const db = await SQLite.openDatabaseAsync('cityquest.db');
        await db.execAsync(`
          PRAGMA foreign_keys = ON;
          PRAGMA journal_mode = WAL;
          CREATE TABLE IF NOT EXISTS quests (
            id TEXT PRIMARY KEY NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            xp INTEGER NOT NULL
          );
          CREATE TABLE IF NOT EXISTS quest_progress (
            questId TEXT PRIMARY KEY NOT NULL REFERENCES quests(id),
            discoveredAt TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS xp_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            questId TEXT NOT NULL REFERENCES quests(id),
            amount INTEGER NOT NULL,
            awardedAt TEXT NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_quests_coordinates
            ON quests(latitude, longitude);
          CREATE INDEX IF NOT EXISTS idx_xp_events_questId
            ON xp_events(questId);
        `);

        for (const quest of INITIAL_QUESTS) {
          await db.runAsync(
            `INSERT OR IGNORE INTO quests
              (id, title, description, category, latitude, longitude, xp)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              quest.id,
              quest.title,
              quest.description,
              quest.category,
              quest.coordinates.latitude,
              quest.coordinates.longitude,
              quest.xp,
            ],
          );
        }
        return db;
      })();
    }
    try {
      return await this.dbPromise;
    } catch (error) {
      this.dbPromise = null;
      throw error;
    }
  }

  async getQuests(): Promise<Quest[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<QuestRow>(`
      SELECT q.id, q.title, q.description, q.category, q.latitude, q.longitude,
             q.xp, CASE WHEN p.questId IS NULL THEN 0 ELSE 1 END AS discovered
      FROM quests q
      LEFT JOIN quest_progress p ON p.questId = q.id
      ORDER BY q.title
    `);

    return this.mapRows(rows);
  }

  async getQuestsInBounds(
    minLatitude: number,
    maxLatitude: number,
    minLongitude: number,
    maxLongitude: number,
  ): Promise<Quest[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<QuestRow>(
      `SELECT q.id, q.title, q.description, q.category, q.latitude, q.longitude,
              q.xp, CASE WHEN p.questId IS NULL THEN 0 ELSE 1 END AS discovered
       FROM quests q
       LEFT JOIN quest_progress p ON p.questId = q.id
       WHERE q.latitude BETWEEN ? AND ? AND q.longitude BETWEEN ? AND ?
       ORDER BY q.title`,
      [minLatitude, maxLatitude, minLongitude, maxLongitude],
    );
    return this.mapRows(rows);
  }

  private mapRows(rows: QuestRow[]): Quest[] {
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      coordinates: { latitude: row.latitude, longitude: row.longitude },
      xp: row.xp,
      discovered: row.discovered === 1,
    }));
  }

  async discoverQuest(questId: string, discoveredAt: string): Promise<boolean> {
    const db = await this.getDb();
    let discovered = false;
    await db.withTransactionAsync(async () => {
      const quest = await db.getFirstAsync<{ xp: number }>(
        'SELECT xp FROM quests WHERE id = ?',
        [questId],
      );
      if (!quest) {
        throw new Error(`Nie znaleziono questu: ${questId}`);
      }

      const existing = await db.getFirstAsync<{ questId: string }>(
        'SELECT questId FROM quest_progress WHERE questId = ?',
        [questId],
      );
      if (existing) {
        return;
      }

      await db.runAsync(
        'INSERT INTO quest_progress (questId, discoveredAt) VALUES (?, ?)',
        [questId, discoveredAt],
      );
      await db.runAsync(
        'INSERT INTO xp_events (questId, amount, awardedAt) VALUES (?, ?, ?)',
        [questId, quest.xp, discoveredAt],
      );
      discovered = true;
    });
    return discovered;
  }

  async getTotalXp(): Promise<number> {
    const db = await this.getDb();
    const row = await db.getFirstAsync<{ total: number | null }>(
      'SELECT SUM(amount) AS total FROM xp_events',
    );
    return row?.total ?? 0;
  }
}
