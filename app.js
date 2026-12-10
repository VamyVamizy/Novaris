import express from 'express';
import os from 'node:os';
import http from 'node:http'
import { Server } from 'socket.io'
import { addsocket} from './socketio.js'
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const projectDirectory = dirname(fileURLToPath(import.meta.url));
const port = Number.parseInt(process.env.PORT ?? '3000', 10);
const networkInterfaces = os.networkInterfaces();
const localIp = Object.values(networkInterfaces)
    .flat()
    .find(address => address && address.family === 'IPv4' && !address.internal)?.address;

app.set('view engine', 'ejs');
app.set('views', join(projectDirectory, 'views'));

app.get('/', (request, response) => {
    response.render('index', { title: 'Build a Website' });
});

app.get('/index.html', (request, response) => {
    response.redirect('/');
});

app.get('/rmmz', (request, response) => {
    response.render('rmmz')
})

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

/*app.listen(port, '0.0.0.0', () => {
    const host = localIp ?? '127.0.0.1';
    console.log(`Novaris Website Builder is running at http://${host}:${port}`);
});*/

addsocket(http, Server, app, port)

export default app;