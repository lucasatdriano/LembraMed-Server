import { DataTypes } from 'sequelize';
import { dateTime } from '../../utils/formatters/date-time.js';

const DATE_FIELDS = ['takendate', 'scheduleddate', 'createdat'];

export default (sequelize) => {
    const MedicationHistory = sequelize.define(
        'tbmedicationshistory',
        {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            medicationid: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: 'tbmedications',
                    key: 'id',
                },
                field: 'medicationid',
            },
            taken: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                field: 'taken',
            },
            takendate: {
                type: DataTypes.DATE,
                allowNull: true,
                field: 'takendate',
            },
            scheduleddate: {
                type: DataTypes.DATE,
                allowNull: false,
                field: 'scheduleddate',
            },
            createdat: {
                type: DataTypes.DATE,
                defaultValue: sequelize.fn('NOW'),
                field: 'createdat',
            },
        },
        {
            timestamps: false,
            tableName: 'tbmedicationshistory',
        },
    );

    MedicationHistory.prototype.toJSON = function () {
        const values = { ...this.get() };

        for (const field of DATE_FIELDS) {
            if (field in values) {
                values[field] = dateTime.toISOWithTimezone(values[field]);
            }
        }

        return values;
    };

    return MedicationHistory;
};
