const dayjs = require('dayjs');
const isoWeek = require('dayjs/plugin/isoWeek');
const isSameOrAfter = require('dayjs/plugin/isSameOrAfter');
const isSameOrBefore = require('dayjs/plugin/isSameOrBefore');

dayjs.extend(isoWeek);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

function matchesFilter(timestamp, timeFilter) {
    const logTime = dayjs(dayjs(timestamp).toISOString());
    const now = dayjs();

    switch (timeFilter) {
        case 'today': {
            return logTime.isSame(now, 'day');
        }
        case 'thisweek': {
            const start = now.startOf('isoWeek');
            const end = now.endOf('isoWeek');
            return logTime.isSameOrAfter(start) && logTime.isSameOrBefore(end);
        }
        case 'lastWeek': {
            const thisMonday = now.startOf('isoWeek');
            const start = thisMonday.subtract(1, 'week');
            const end = thisMonday.subtract(1, 'day');
            return logTime.isSameOrAfter(start) && logTime.isSameOrBefore(end);
        }
        case 'all':
        default: {
            return true;
        }
    }
}

module.exports = { matchesFilter };
