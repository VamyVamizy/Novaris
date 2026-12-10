
/*:
 * @target MZ
 * @plugindesc Remote control RPG Maker MZ through Socket.IO.
 *
 * @param ServerURL
 * @text Socket Server URL
 * @type string
 * @default http://127.0.0.1:3000
 *
 *
 * @param DoorSwitch
 * @text Door Switch ID
 * @type switch
 * @default 10
 *
 *
 * @help
 * Commands:
 *
 * OPEN_DOOR
 * CLOSE_DOOR
 *
 * The server must be running.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "SocketController";
    const params = PluginManager.parameters(PLUGIN_NAME);

    const SERVER_URL =
        params.ServerURL || "http://localhost:3000";

    const GAME_NAME =
        params.GameName || "My RPG Maker Game";

    const DOOR_SWITCH =
        Number(params.DoorSwitch || 10);
    let socket = null;
    let socketScriptLoading = false;
    let id;

    //-------------------------------------------------------------------------
    // Load Socket.IO client from our server
    //-------------------------------------------------------------------------

    function loadSocketClient(callback) {
        if (typeof window.io === "function") {
            callback();
            return;
        }

        if (socketScriptLoading) {
            return;
        }

        socketScriptLoading = true;

        const script = document.createElement("script");

        script.src = SERVER_URL + "/socket.io/socket.io.js";

        script.onload = () => {
            socketScriptLoading = false;
            callback();
        };

        script.onerror = () => {
            socketScriptLoading = false;
            console.error("[SocketController] Failed to load Socket.IO client");
        };

        document.head.appendChild(script);
    }

    //-------------------------------------------------------------------------
    // Connect
    //-------------------------------------------------------------------------

    function connectSocket() {
        if (socket) {
            return;
        }

        loadSocketClient(() => {
            socket = window.io(SERVER_URL);

            socket.on("connect", () => {
                console.log("[SocketController] Connected");

                socket.emit("registerGame", {
                    name: GAME_NAME
                });
            });

            socket.on("registered", (data) => {
                console.log("[SocketController] Registered:", data);
                id = data.id
            });

            socket.on("disconnect", () => {
                console.log("[SocketController] Disconnected");
            });

            socket.on("connect_error", (error) => {
                console.error("[SocketController] Connection error:", error);
            });

            socket.on("gameCommand", handleCommand);
        });
    }

    //-------------------------------------------------------------------------
    // Commands
    //-------------------------------------------------------------------------

    function handleCommand(data) {
        if (!data || typeof data.command !== "string") {
            return;
        }

        console.log("[SocketController] Command received:", data);

        $gameVariables.setValue(1, id)

        switch (data.command) {
            case "SEND_PROGRESS":

                for (const i in data.args) {
                    if (data.args[i] == 'html101') {
                        $gameSwitches.setValue(1, true);
                    }
                    if (data.args[i] == 'html102') {
                        $gameSwitches.setValue(2, true);
                    }
                    if (data.args[i] == 'css101') {
                        $gameSwitches.setValue(3, true);
                    }
                    if (data.args[i] == 'css102') {
                        $gameSwitches.setValue(4, true);
                    }
                    if (data.args[i] == 'js101') {
                        $gameSwitches.setValue(5, true);
                    }
                    if (data.args[i] == 'js102') {
                        $gameSwitches.setValue(6, true);
                    }
                }
                break;

            default:
                console.warn("[SocketController] Unknown command:", data.command);
                break;
        }
    }
    //-------------------------------------------------------------------------
    // Boot
    //-------------------------------------------------------------------------

    const _Scene_Boot_start = Scene_Boot.prototype.start;

    Scene_Boot.prototype.start = function () {
        _Scene_Boot_start.call(this);
        connectSocket();
    };

})();