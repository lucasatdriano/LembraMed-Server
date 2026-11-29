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
