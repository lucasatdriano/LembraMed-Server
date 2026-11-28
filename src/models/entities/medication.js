import { DataTypes } from 'sequelize';
import { dateTime } from '../../utils/formatters/date-time.js';

const DATE_FIELDS = [
    'hourfirstdose',
    'hournextdose',
    'periodstart',
    'periodend',
    'pendinguntil',
    'createdat',
    'updatedat',
];

export default (sequelize) => {
    const Medication = sequelize.define(
        'tbmedications',
        {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            hourfirstdose: {
                type: DataTypes.DATE,
                allowNull: false,
                field: 'hourfirstdose',
            },
            hournextdose: {
                type: DataTypes.DATE,
                allowNull: true,
                field: 'hournextdose',
            },
            periodstart: {
                type: DataTypes.DATE,
                allowNull: true,
                field: 'periodstart',
            },
            periodend: {
                type: DataTypes.DATE,
                allowNull: true,
                field: 'periodend',
            },
            status: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
                field: 'status',
            },
            pendingconfirmation: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
                field: 'pendingconfirmation',
            },
            pendinguntil: {
                type: DataTypes.DATE,
                allowNull: true,
                field: 'pendinguntil',
            },
            doseintervalid: {
                type: DataTypes.INTEGER,
                allowNull: false,
                references: {
                    model: 'tbdoseintervals',
                    key: 'id',
                },
                field: 'doseintervalid',
            },
            userid: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: 'tbusers',
                    key: 'id',
                },
                field: 'userid',
            },
            createdat: {
                type: DataTypes.DATE,
                defaultValue: sequelize.fn('NOW'),
                field: 'createdat',
            },
            updatedat: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
                field: 'updatedat',
            },
        },
        {
            timestamps: false,
            tableName: 'tbmedications',
        },
    );

    Medication.prototype.toJSON = function () {
        const values = { ...this.get() };

        for (const field of DATE_FIELDS) {
            if (field in values) {
                values[field] = dateTime.toISOWithTimezone(values[field]);
            }
        }

        return values;
    };

    return Medication;
};
