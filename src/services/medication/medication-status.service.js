import { Op } from 'sequelize';
import { MedicationRepository } from '../../repositories/medication.repository.js';
import { dateTime } from '../../utils/formatters/date-time.js';

export class MedicationStatusService {
    static async markExpiredAsInactive(now) {
        const startOfDay = dateTime.startOfDay(now);

        const medications = await MedicationRepository.findAll({
            where: {
                periodend: {
                    [Op.ne]: null,
                    [Op.lt]: startOfDay,
                },
                status: true,
            },
        });

        for (const med of medications) {
            await MedicationRepository.update(med, {
                hournextdose: null,
                status: false,
                pendingconfirmation: false,
                pendinguntil: null,
            });
        }
    }
}
