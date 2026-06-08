// ======================================
// BLE CONFIGURATION
// ======================================

const SERVICE_UUID =
    "4fafc201-1fb5-459e-8fcc-c5c9c331914b";

const CHARACTERISTIC_UUID =
    "beb5483e-36e1-4688-b7f5-ea07361b26a8";

// ======================================
// GLOBALS
// ======================================

let device = null;
let server = null;
let service = null;
let characteristic = null;

// ======================================
// UI
// ======================================

const statusElement =
    document.getElementById("status");

const connectBtn =
    document.getElementById("connectBtn");

const openBtn =
    document.getElementById("openBtn");

const closeBtn =
    document.getElementById("closeBtn");

const messageElement =
    document.getElementById("message");

// ======================================
// EVENTS
// ======================================

connectBtn.addEventListener(
    "click",
    connectDevice
);

openBtn.addEventListener(
    "click",
    sendOpenCommand
);

closeBtn.addEventListener(
    "click",
    sendCloseCommand
);

// ======================================
// UI HELPERS
// ======================================

function showMessage(message) {

    messageElement.textContent = message;
}

function updateStatus(state) {

    statusElement.classList.remove(
        "connected",
        "connecting",
        "disconnected"
    );

    if (state === "connecting") {

        statusElement.textContent =
            "🟡 Connecting";

        statusElement.classList.add(
            "connecting"
        );
    }

    else if (state === "connected") {

        statusElement.textContent =
            "🟢 Connected";

        statusElement.classList.add(
            "connected"
        );
    }

    else {

        statusElement.textContent =
            "🔴 Disconnected";

        statusElement.classList.add(
            "disconnected"
        );
    }
}

// ======================================
// CONNECT
// ======================================

async function connectDevice() {

    if (!navigator.bluetooth) {

        showMessage(
            "Web Bluetooth is not supported in this browser."
        );

        return;
    }

    try {

        updateStatus("connecting");

        device =
            await navigator.bluetooth.requestDevice({
                acceptAllDevices: true,
                optionalServices: [SERVICE_UUID]
            });

        device.addEventListener(
            "gattserverdisconnected",
            handleDisconnect
        );

        server =
            await device.gatt.connect();

        service =
            await server.getPrimaryService(
                SERVICE_UUID
            );

        characteristic =
            await service.getCharacteristic(
                CHARACTERISTIC_UUID
            );

        updateStatus("connected");

        openBtn.disabled = false;
        closeBtn.disabled = false;

        showMessage(
            "ESP32 connected successfully."
        );

    } catch (error) {

        console.error(error);

        updateStatus("disconnected");

        openBtn.disabled = true;
        closeBtn.disabled = true;

        if (
            error.name === "NotFoundError" ||
            error.name === "NotAllowedError"
        ) {

            showMessage(
                "Device selection cancelled."
            );
        }

        else {

            showMessage(
                "Failed to connect to ESP32."
            );
        }
    }
}

// ======================================
// DISCONNECT
// ======================================

function handleDisconnect() {

    updateStatus("disconnected");

    openBtn.disabled = true;
    closeBtn.disabled = true;

    showMessage(
        "ESP32 disconnected."
    );
}

// ======================================
// SEND COMMAND
// ======================================

async function sendCommand(command) {

    if (!characteristic) {

        showMessage(
            "ESP32 is not connected."
        );

        return;
    }

    try {

        const payload = {
            command: command
        };

        const encoder =
            new TextEncoder();

        const data =
            encoder.encode(
                JSON.stringify(payload)
            );

        await characteristic.writeValue(
            data
        );

        showMessage(
            command +
            " command sent successfully."
        );

        console.log(
            JSON.stringify(payload)
        );

    } catch (error) {

        console.error(error);

        showMessage(
            "Failed to send command."
        );
    }
}

// ======================================
// OPEN
// ======================================

async function sendOpenCommand() {

    await sendCommand("OPEN");
}

// ======================================
// CLOSE
// ======================================

async function sendCloseCommand() {

    await sendCommand("CLOSE");
}