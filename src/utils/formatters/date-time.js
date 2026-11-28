import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

const TIMEZONE = 'America/Sao_Paulo';
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const HAS_OFFSET_REGEX = /(Z|[+-]\d{2}:?\d{2})$/i;

export const dateTime = {
    timeZone: TIMEZONE,

    now(date = Date.now()) {
        return new Date(date);
    },

    toDateString(date) {
        if (typeof date === 'string' && DATE_ONLY_REGEX.test(date)) return date;

        return formatInTimeZone(new Date(date), TIMEZONE, 'yyyy-MM-dd');
    },

    startOfDay(date) {
        if (!date) return null;

        return fromZonedTime(
            `${this.toDateString(date)}T00:00:00.000`,
            TIMEZONE,
        );
    },

    endOfDay(date) {
        if (!date) return null;

        return fromZonedTime(
            `${this.toDateString(date)}T23:59:59.999`,
            TIMEZONE,
        );
    },

    format(date, formatStr = 'yyyy-MM-dd HH:mm:ss') {
        if (!date) return null;

        const parsed = date instanceof Date ? date : new Date(date);

        if (isNaN(parsed.getTime())) return null;

        return formatInTimeZone(parsed, TIMEZONE, formatStr);
    },

    toTimeString(date) {
        if (!date) return null;

        return formatInTimeZone(date, TIMEZONE, 'HH:mm');
    },

    timeStringToDate(timeString, baseDate = null) {
        if (!timeString) {
            return null;
        }

        const base = baseDate ? new Date(baseDate) : new Date();
        const date = formatInTimeZone(base, TIMEZONE, 'yyyy-MM-dd');
        const [hours, minutes] = timeString.split(':');

        return fromZonedTime(
            `${date}T${hours.padStart(2, '0')}:${minutes}:00`,
            TIMEZONE,
        );
    },

    isSameTime(date1, date2) {
        return this.toTimeString(date1) === this.toTimeString(date2);
    },

    toTimestamp(value, referenceDate = null) {
        if (!value) return null;

        if (value instanceof Date) return value;

        if (typeof value === 'string' && value.includes('T')) {
            return HAS_OFFSET_REGEX.test(value)
                ? new Date(value)
                : fromZonedTime(value, TIMEZONE);
        }

        if (typeof value === 'string' && value.includes(':')) {
            return this.timeStringToDate(value, referenceDate);
        }

        if (typeof value === 'number') {
            return new Date(value);
        }

        return new Date(value);
    },

    toISO(value) {
        if (!value) return null;

        const date = value instanceof Date ? value : new Date(value);

        if (isNaN(date.getTime())) return null;

        return date.toISOString();
    },

    toISOWithTimezone(value) {
        if (!value) return null;

        const date = value instanceof Date ? value : new Date(value);

        if (isNaN(date.getTime())) return null;

        return formatInTimeZone(date, TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss.SSSXXX");
    },

    extractTime(timestamp) {
        if (!timestamp) return null;

        const date =
            typeof timestamp === 'string' ? new Date(timestamp) : timestamp;

        if (isNaN(date.getTime())) return null;

        return this.toTimeString(date);
    },
};
