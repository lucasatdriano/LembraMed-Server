import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { dateTime } from './date-time.js';
import { calculateNextSchedule } from '../helpers/medication-time.helper.js';

process.env.TZ = 'UTC';

const SP_16H = new Date('2026-11-27T19:00:00.000Z');

const SP_22H30 = new Date('2026-11-28T01:30:00.000Z');

describe('ambiente', () => {
    test('o processo de teste está em UTC', () => {
        assert.equal(
            new Date(2026, 0, 1).getTimezoneOffset(),
            0,
            'TZ=UTC não foi aplicado: os testes não reproduzem o servidor',
        );
    });
});

describe('dateTime.now', () => {
    test('devolve o instante real, sem deslocar horas', () => {
        assert.equal(
            dateTime.now(SP_16H).toISOString(),
            '2026-11-27T19:00:00.000Z',
        );
    });

    test('sem argumento, devolve o instante atual', () => {
        const diff = Math.abs(dateTime.now().getTime() - Date.now());
        assert.ok(diff < 1000);
    });
});

describe('dateTime.timeStringToDate', () => {
    test('"16:00" vira 16h de Brasília (19:00Z)', () => {
        assert.equal(
            dateTime.timeStringToDate('16:00', SP_16H).toISOString(),
            '2026-11-27T19:00:00.000Z',
        );
    });

    test('hora com um dígito: "9:30" vira 09:30 de Brasília', () => {
        assert.equal(
            dateTime.timeStringToDate('9:30', SP_16H).toISOString(),
            '2026-11-27T12:30:00.000Z',
        );
    });

    test('usa o dia de Brasília, não o dia em UTC', () => {
        assert.equal(
            dateTime.timeStringToDate('16:00', SP_22H30).toISOString(),
            '2026-11-27T19:00:00.000Z',
        );
    });
});

describe('dateTime.startOfDay / endOfDay', () => {
    test('data pura vira 00:00 e 23:59:59.999 de Brasília', () => {
        assert.equal(
            dateTime.startOfDay('2026-11-27').toISOString(),
            '2026-11-27T03:00:00.000Z',
        );
        assert.equal(
            dateTime.endOfDay('2026-11-27').toISOString(),
            '2026-11-28T02:59:59.999Z',
        );
    });

    test('instante às 22:30 de Brasília ainda pertence ao dia 27', () => {
        assert.equal(
            dateTime.startOfDay(SP_22H30).toISOString(),
            '2026-11-27T03:00:00.000Z',
        );
        assert.equal(
            dateTime.endOfDay(SP_22H30).toISOString(),
            '2026-11-28T02:59:59.999Z',
        );
    });

    test('valor vazio devolve null', () => {
        assert.equal(dateTime.startOfDay(null), null);
        assert.equal(dateTime.endOfDay(undefined), null);
    });
});

describe('dateTime.toTimestamp', () => {
    test('"HH:mm" é interpretado como horário de Brasília', () => {
        assert.equal(
            dateTime.toTimestamp('16:00', SP_16H).toISOString(),
            '2026-11-27T19:00:00.000Z',
        );
    });

    test('ISO sem offset é interpretado como horário de Brasília', () => {
        assert.equal(
            dateTime.toTimestamp('2026-11-27T16:00:00').toISOString(),
            '2026-11-27T19:00:00.000Z',
        );
        assert.equal(
            dateTime.toTimestamp('2026-11-27T16:00:00.000').toISOString(),
            '2026-11-27T19:00:00.000Z',
        );
    });

    test('ISO com Z ou com -03:00 é um instante absoluto', () => {
        assert.equal(
            dateTime.toTimestamp('2026-11-27T19:00:00.000Z').toISOString(),
            '2026-11-27T19:00:00.000Z',
        );
        assert.equal(
            dateTime.toTimestamp('2026-11-27T16:00:00-03:00').toISOString(),
            '2026-11-27T19:00:00.000Z',
        );
    });
});

describe('saída para o front', () => {
    test('toTimeString mostra a hora de Brasília', () => {
        assert.equal(dateTime.toTimeString(SP_16H), '16:00');
        assert.equal(dateTime.toTimeString(SP_22H30), '22:30');
    });

    test('format mostra a hora de Brasília', () => {
        assert.equal(dateTime.format(SP_16H, 'HH:mm:ss'), '16:00:00');
        assert.equal(dateTime.format(SP_22H30, 'yyyy-MM-dd'), '2026-11-27');
    });

    test('toISOWithTimezone escreve -03:00 e preserva o instante', () => {
        const iso = dateTime.toISOWithTimezone(SP_16H);

        assert.equal(iso, '2026-11-27T16:00:00.000-03:00');
        assert.equal(new Date(iso).getTime(), SP_16H.getTime());
    });
});

describe('calculateNextSchedule (próxima dose nunca no passado)', () => {
    // primeira dose 16:00 (19:00Z); agora são 18:00 de Brasília (21:00Z)
    const now = new Date('2026-11-27T21:00:00.000Z');

    test('intervalo de 4h: 16:00 vira 20:00', () => {
        assert.equal(
            calculateNextSchedule(SP_16H, 4, now).toISOString(),
            '2026-11-27T23:00:00.000Z',
        );
    });

    test('intervalo de 24h: 16:00 vira 16:00 do dia seguinte', () => {
        assert.equal(
            calculateNextSchedule(SP_16H, 24, now).toISOString(),
            '2026-11-28T19:00:00.000Z',
        );
    });

    test('horário ainda no futuro não muda', () => {
        const early = new Date('2026-11-27T15:00:00.000Z');

        assert.equal(
            calculateNextSchedule(SP_16H, 4, early).toISOString(),
            '2026-11-27T19:00:00.000Z',
        );
    });
});
