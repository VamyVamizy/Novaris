function addsocket(http, Server, app, port) {
    const server = http.createServer(app);

    const io = new Server(server, {
        cors: {
            origin: '*'
        }
    });

    const games = new Map();
    const ALLOWED_COMMANDS = new Set([
        'SEND_PROGRESS',
        'SEND_ID'
    ]);

    io.on('connection', socket => {
        socket.on('registerGame', data => {
            const name =
                typeof data?.name === 'string'
                    ? data.name.substring(0, 64)
                    : 'RPG Maker Game';

            socket.data.type = 'game';
            socket.data.gameName = name;

            games.set(socket.id, {
                id: socket.id,
                name,
                socket
            });

            socket.emit('registered', {
                id: socket.id,
                name
            });

            io.emit('gameList', getGameList());
        });

        socket.on('gameCommand', data => {
            if (socket.data.type === 'game') {
                return;
            }

            if (!data || !ALLOWED_COMMANDS.has(data.command)) {
                socket.emit('commandError', 'Command not allowed');
                return;
            }

            const payload = {
                command: data.command,
                args: data.args || {},
                timestamp: Date.now()
            };

            if (data.target && games.has(data.target)) {
                games.get(data.target).socket.emit('gameCommand', payload);
            } else {
                for (const game of games.values()) {
                    game.socket.emit('gameCommand', payload);
                }
            }
        });

        socket.on('getGames', () => {
            socket.emit('gameList', getGameList());
        });

        socket.on('disconnect', () => {
            games.delete(socket.id);
            io.emit('gameList', getGameList());
        });
    });

    function getGameList() {
        return [...games.values()].map(game => ({
            id: game.id,
            name: game.name
        }));
    }

    server.listen(port, '0.0.0.0', () => {
        console.log(`Server is running on port ${port}`);
    });
}
export { addsocket }