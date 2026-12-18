import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import os from 'node:os';
import http from 'node:http';
import { Server } from 'socket.io';
import { addsocket } from './socketio.js';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import sqlite3 from 'sqlite3';

const app = express();
const projectDirectory = dirname(fileURLToPath(import.meta.url));
const port = Number.parseInt(process.env.PORT ?? '3000', 10);
const networkInterfaces = os.networkInterfaces();
const localIp = Object.values(networkInterfaces)
    .flat()
    .find(address => address && address.family === 'IPv4' && !address.internal)?.address;

const formbarApiUrl = process.env.FORMBAR_API_URL || 'https://formbarapi.yorktechapps.com';
const formbarClientUrl = process.env.FORMBAR_CLIENT_URL || 'https://formbeta.yorktechapps.com';
const thisAppUrl = process.env.THIS_APP_URL || `http://localhost:${port}`;

app.set('view engine', 'ejs');
app.set('views', join(projectDirectory, 'views'));

const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET || 'novaris-development-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 8
    }
});

app.use(sessionMiddleware);
app.use(express.json({ limit: '100kb' }));

const progressDirectory = join(projectDirectory, 'data');
mkdirSync(progressDirectory, { recursive: true });

const progressDatabase = new sqlite3.Database(join(progressDirectory, 'novaris.db'));
progressDatabase.run(`
    CREATE TABLE IF NOT EXISTS account_progress (
        account_id TEXT PRIMARY KEY,
        version TEXT,
        completed TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )
`);

async function validateFormbarToken(token) {
    const response = await fetch(`${formbarApiUrl}/api/v1/user/me`, {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json'
        }
    });

    const text = await response.text();

    if (!response.ok) {
        let message = `Formbar rejected the token (HTTP ${response.status})`;

        try {
            const body = JSON.parse(text);
            message = body.error?.message || body.message || message;
        } catch {
            // The server returned HTML or an unexpected plain-text response.
        }

        const error = new Error(message);
        error.statusCode = response.status;
        throw error;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
        throw new Error('Formbar API returned a non-JSON response');
    }

    const body = JSON.parse(text);
    return body.data || body;
}

function requireFormbarLogin(request, response, next) {
    if (request.session.formbarToken) return next();

    const callbackUrl = `${thisAppUrl}/login/callback`;
    const loginUrl = new URL('/oauth', formbarClientUrl);
    loginUrl.searchParams.set('redirectURL', callbackUrl);
    return response.redirect(loginUrl.toString());
}

app.get('/login', requireFormbarLogin);

app.get('/login/callback', async (request, response, next) => {
    const token = request.query.token;

    if (typeof token !== 'string' || token.length === 0) {
        return response.status(400).send('Missing Formbar token');
    }

    try {
        const user = await validateFormbarToken(token);
        if (!user) return response.status(401).send('Invalid Formbar token');

        request.session.formbarToken = token;
        request.session.formbarUser = user;
        response.redirect('/');
    } catch (error) {
        if (error.statusCode === 401 || error.statusCode === 403) {
            return response.status(401).send(error.message);
        }
        next(error);
    }
});

app.get('/logout', (request, response) => {
    request.session.destroy(() => response.redirect('/login'));
});

function getProgressAccountKey(request) {
    const user = request.session.formbarUser;
    return user?.id !== undefined && user?.id !== null
        ? String(user.id)
        : null;
}

app.get('/api/progress', requireFormbarLogin, async (request, response, next) => {
    try {
        const accountKey = getProgressAccountKey(request);
        if (!accountKey) return response.status(400).json({ error: 'Formbar account ID unavailable' });
        response.json(await getProgress(accountKey));
    } catch (error) {
        next(error);
    }
});

app.put('/api/progress', requireFormbarLogin, async (request, response, next) => {
    try {
        const accountKey = getProgressAccountKey(request);
        if (!accountKey) return response.status(400).json({ error: 'Formbar account ID unavailable' });
        if (!Array.isArray(request.body.completed)) {
            return response.status(400).json({ error: 'completed must be an array' });
        }

        const completed = [...new Set(request.body.completed
            .filter(index => Number.isInteger(index) && index >= 0))];
        const version = typeof request.body.version === 'string' ? request.body.version : null;
        response.json(await saveProgress(accountKey, version, completed));
    } catch (error) {
        next(error);
    }
});

app.delete('/api/progress', requireFormbarLogin, async (request, response, next) => {
    try {
        const accountKey = getProgressAccountKey(request);
        if (!accountKey) return response.status(400).json({ error: 'Formbar account ID unavailable' });
        await resetProgress(accountKey);
        response.json({ version: null, completed: [] });
    } catch (error) {
        next(error);
    }
});

app.get('/', requireFormbarLogin, (request, response) => {
    response.render('index', {
        title: 'Build a Website',
        user: request.session.formbarUser,
        displayName: getFormbarDisplayName(request.session.formbarUser)
    });
});

app.get('/index.html', (request, response) => {
    response.redirect('/');
});

app.get('/rmmz', requireFormbarLogin, (request, response) => {
    response.render('rmmz', {
        user: request.session.formbarUser,
        displayName: getFormbarDisplayName(request.session.formbarUser)
    });
});

const rmmzProjectDirectory = join(projectDirectory, 'rmmz', 'distribution', 'Project1');

// Serve the game's assets under both the dashboard URL and the project path.
app.use('/rmmzgame', requireFormbarLogin, express.static(rmmzProjectDirectory));
app.use('/rmmz/distribution/Project1', requireFormbarLogin, express.static(rmmzProjectDirectory));

app.get('/rmmzgame', requireFormbarLogin, (request, response) => {
    response.sendFile(join(rmmzProjectDirectory, 'index.html'));
});

app.use(express.static(join(projectDirectory, 'public')));

app.get('/pa.css', (request, response) => {
    response.sendFile(join(projectDirectory, 'public', 'css', 'pa.css'));
});

app.get('/public/css/pa.css', (request, response) => {
    response.sendFile(join(projectDirectory, 'public', 'css', 'pa.css'));
});

app.get('/public/js/pa.js', (request, response) => {
    response.sendFile(join(projectDirectory, 'public', 'js', 'pa.js'));
});

app.get('/public/img/herta.png', (request, response) => {
    response.sendFile(join(projectDirectory, 'public', 'img', 'herta.png'));
});

app.get('/public/img/logo.png', (request, response) => {
    response.sendFile(join(projectDirectory, 'public', 'img', 'logo.png'));
});

app.use((request, response) => {
    response.status(404).send('Page not found');
});

addsocket(http, Server, app, port, sessionMiddleware);

export default app;

function getFormbarDisplayName(user) {
    if (!user) return 'Student';

    return user.displayName
        || user.name
        || user.username
        || [user.firstName, user.lastName].filter(Boolean).join(' ')
        || 'Student';
}

async function getProgress(accountKey) {
    return new Promise((resolve, reject) => {
        progressDatabase.get(
            'SELECT version, completed, updated_at FROM account_progress WHERE account_id = ?',
            [accountKey],
            (error, row) => {
                if (error) {
                    return reject(error);
                }
                if (!row) {
                    return resolve({ version: null, completed: [] });
                }

                try {
                    const progress = {
                        version: row.version,
                        completed: JSON.parse(row.completed),
                        updatedAt: row.updated_at
                    };
                    resolve(progress);
                } catch (parseError) {
                    reject(parseError);
                }
            }
        );
    });
}

async function saveProgress(accountKey, version, completed) {
    const updatedAt = new Date().toISOString();
    const progress = { version, completed, updatedAt };

    return new Promise((resolve, reject) => {
        progressDatabase.run(`
            INSERT INTO account_progress (account_id, version, completed, updated_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(account_id) DO UPDATE SET
                version = excluded.version,
                completed = excluded.completed,
                updated_at = excluded.updated_at
        `, [accountKey, progress.version, JSON.stringify(progress.completed), updatedAt], error => {
            if (error) {
                return reject(error);
            }
            resolve(progress);
        });
    });
}

async function resetProgress(accountKey) {
    return new Promise((resolve, reject) => {
        progressDatabase.run(
            'DELETE FROM account_progress WHERE account_id = ?',
            [accountKey],
            error => {
                if (error) {
                    return reject(error);
                }
                resolve();
            }
        );
    });
}