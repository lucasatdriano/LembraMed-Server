import { isAfter, isBefore, differenceInMinutes, parseISO } from 'date-fns';
import { dateTime } from '../formatters/date-time.js';

const getMinutesOfDay = (timestamp) => {
    if (!timestamp) return Infinity;

    const date =
        typeof timestamp === 'string' ? parseISO(timestamp) : timestamp;
    const [hours, minutes] = dateTime.toTimeString(date).split(':').map(Number);

    return hours * 60 + minutes;
};

const isMedicationOverdue = (medication, currentDate) => {
    if (!medication.status || !medication.hournextdose) return false;
    if (medication.pendingconfirmation) return false;

    const doseDate =
        typeof medication.hournextdose === 'string'
            ? parseISO(medication.hournextdose)
            : medication.hournextdose;

    return isBefore(doseDate, currentDate);
};

export const sortMedicationsByPriority = (
    medications,
    currentDate = new Date(),
) => {
    if (!medications || !Array.isArray(medications)) {
        return [];
    }

    return [...medications].sort((a, b) => {
        const aFinished = !a.status;
        const bFinished = !b.status;

        if (aFinished && !bFinished) return 1;
        if (!aFinished && bFinished) return -1;
        if (aFinished && bFinished) return 0;

        const aOverdue = isMedicationOverdue(a, currentDate);
        const bOverdue = isMedicationOverdue(b, currentDate);

        if (aOverdue && !bOverdue) return -1;
        if (!aOverdue && bOverdue) return 1;

        const aTime = getMinutesOfDay(a.hournextdose);
        const bTime = getMinutesOfDay(b.hournextdose);

        return aTime - bTime;
    });
};

export const isDoseOverdue = (medication, currentDate = new Date()) => {
    if (!medication?.status || !medication?.hournextdose) return false;
    if (medication.pendingconfirmation) return false;

    const doseDate =
        typeof medication.hournextdose === 'string'
            ? parseISO(medication.hournextdose)
            : medication.hournextdose;

    return isBefore(doseDate, currentDate);
};

export const getMinutesUntilNextDose = (
    medication,
    currentDate = new Date(),
) => {
    if (!medication?.hournextdose) return Infinity;

    const doseDate =
        typeof medication.hournextdose === 'string'
            ? parseISO(medication.hournextdose)
            : medication.hournextdose;

    return differenceInMinutes(doseDate, currentDate);
};

export const formatDoseTime = (timestamp, format = 'HH:mm') => {
    if (!timestamp) return '--:--';

    const date =
        typeof timestamp === 'string' ? parseISO(timestamp) : timestamp;

    if (format === 'HH:mm' || format === 'HH:mm:ss') {
        return dateTime.format(date, format);
    }

    return date.toLocaleString('pt-BR', { timeZone: dateTime.timeZone });
};

export const groupMedicationsByPriority = (
    medications,
    currentDate = new Date(),
) => {
    const sorted = sortMedicationsByPriority(medications, currentDate);

    return {
        overdue: sorted.filter(
            (m) => m.status && isMedicationOverdue(m, currentDate),
        ),
        pending: sorted.filter(
            (m) => m.status && !isMedicationOverdue(m, currentDate),
        ),
        inactive: sorted.filter((m) => !m.status),
        all: sorted,
    };
};

export const isTodaysDoseTaken = (
    medicationHistory,
    medicationId,
    currentDate = new Date(),
) => {
    if (!medicationHistory || !Array.isArray(medicationHistory)) return false;

    const today = dateTime.startOfDay(currentDate);
    const tomorrow = new Date(dateTime.endOfDay(currentDate).getTime() + 1);

    return medicationHistory.some(
        (history) =>
            history.medicationid === medicationId &&
            history.taken === true &&
            isAfter(history.scheduleddate, today) &&
            isBefore(history.scheduleddate, tomorrow),
    );
};
