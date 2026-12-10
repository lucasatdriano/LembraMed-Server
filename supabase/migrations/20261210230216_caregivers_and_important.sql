ALTER TABLE tbmedications
ADD COLUMN important BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE tbcaregivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    caregiverid UUID NOT NULL,
    patientid UUID NOT NULL,

    nickname VARCHAR(255),

    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    canmanage BOOLEAN NOT NULL DEFAULT TRUE,

    createdat TIMESTAMPTZ DEFAULT NOW(),

    FOREIGN KEY (caregiverid)
        REFERENCES tbusers(id) ON DELETE CASCADE,

    FOREIGN KEY (patientid)
        REFERENCES tbusers(id) ON DELETE CASCADE,

    CONSTRAINT uq_tbcaregivers_pair
        UNIQUE (caregiverid, patientid),

    CONSTRAINT ck_tbcaregivers_not_self
        CHECK (caregiverid <> patientid),

    CONSTRAINT ck_tbcaregivers_status
        CHECK (status IN ('pending', 'accepted', 'revoked'))
);

CREATE INDEX idx_tbcaregivers_patientid
ON tbcaregivers(patientid);

CREATE INDEX idx_tbmedications_userid
ON tbmedications(userid);