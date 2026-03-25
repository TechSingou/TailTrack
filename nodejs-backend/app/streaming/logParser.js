function logParser(line) {
    const regex = /^((?:0|[1-9]\d*)) \[(.*?)\] (\w+) \[(.*?)\] - (.*)$/;
    const match = line.match(regex);
    if (!match) return null;

    return {
        id: match[1],
        timestamp: match[2],
        level: match[3],
        service: match[4],
        message: match[5]
    };
}

module.exports = { logParser };