CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS tbusers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    username VARCHAR(255) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    createdat TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tbdoseintervals (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    intervalinhours SMALLINT NOT NULL UNIQUE,
    createdat TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tbdevices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255),
    createdat TIMESTAMPTZ DEFAULT NOW(),
    lastseen TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tbcontacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    numberphone VARCHAR(255) NOT NULL,
    userid UUID NOT NULL,
    createdat TIMESTAMPTZ DEFAULT NOW(),

    FOREIGN KEY (userid)
        REFERENCES tbusers(id)
);


CREATE TABLE IF NOT EXISTS tbaccountdevices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    userid UUID NOT NULL,
    deviceid UUID NOT NULL,
    accesstoken TEXT,
    createdat TIMESTAMPTZ DEFAULT NOW(),
    lastused TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tbmedications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    hourfirstdose TIMESTAMPTZ NOT NULL,
    hournextdose TIMESTAMPTZ,
    periodstart TIMESTAMPTZ,
    periodend TIMESTAMPTZ,
    status BOOLEAN NOT NULL DEFAULT TRUE,
    pendingconfirmation BOOLEAN DEFAULT FALSE,
    pendinguntil TIMESTAMPTZ,
    doseintervalid INTEGER NOT NULL,
    userid UUID NOT NULL,
    createdat TIMESTAMPTZ DEFAULT NOW(),
    updatedat TIMESTAMPTZ DEFAULT NOW(),

    FOREIGN KEY (doseintervalid)
        REFERENCES tbdoseintervals(id),
    FOREIGN KEY (userid)
        REFERENCES tbusers(id)
);

CREATE TABLE IF NOT EXISTS tbmedicationshistory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    medicationid UUID NOT NULL,
    taken BOOLEAN NOT NULL,
    takendate TIMESTAMPTZ,
    scheduleddate TIMESTAMPTZ NOT NULL,
    createdat TIMESTAMPTZ DEFAULT NOW(),

    FOREIGN KEY (medicationid)
        REFERENCES tbmedications(id)
);

CREATE TABLE IF NOT EXISTS tbnotifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    userid UUID NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    sentat TIMESTAMPTZ DEFAULT NOW(),
    readat TIMESTAMPTZ,
    isread BOOLEAN DEFAULT FALSE
);


CREATE TABLE IF NOT EXISTS tbpushsubscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    userid UUID NOT NULL,
    deviceid UUID NOT NULL,
    endpoint TEXT NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    createdat TIMESTAMPTZ DEFAULT NOW(),
    lastused TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tbrefreshtokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token TEXT NOT NULL UNIQUE,
    userid UUID NOT NULL,
    deviceid UUID NOT NULL,
    revoked BOOLEAN DEFAULT FALSE,
    expiresat TIMESTAMPTZ NOT NULL,
    createdat TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tbrefreshtokens_user_device
ON tbrefreshtokens(userid, deviceid);

CREATE INDEX IF NOT EXISTS idx_tbrefreshtokens_expiresat
ON tbrefreshtokens(expiresat);

CREATE INDEX IF NOT EXISTS idx_tbrefreshtokens_token
ON tbrefreshtokens(token);