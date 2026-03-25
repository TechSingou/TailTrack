const fs = require('fs');
const path = require('path');

const ID_FILE = path.resolve('last-id.json');

function loadLastLogId() {
    try {
        const data = fs.readFileSync(ID_FILE, 'utf-8');
        return parseInt(JSON.parse(data).lastId, 10);
    } catch (e) {
        return 0; // File doesn't exist or error => start at 0
    }
}

function saveLastLogId(id) {
    fs.writeFileSync(ID_FILE, JSON.stringify({ lastId: id }), 'utf-8');
}

module.exports = {
    loadLastLogId,
    saveLastLogId
};
