/*
    Dino Predictor: user accounts

      - dbo.Users keeps the accounts;
      - Users.DisplayName is the shown name, not unique; the login is the email, unique, case-insensitive
        (database collation);
      - Users.AvatarUrl is the uploaded photo (Cloudinary, AvatarPublicId) or the Google photo;
      - dbo.RefreshTokens keeps only SHA-256 hashes of the refresh tokens;
      - a prediction may belong to a user, UserId NULL is the guest (the existing predictions, the anonymous
        ones and the ones of deleted accounts);
*/

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET XACT_ABORT ON;
BEGIN TRANSACTION;

IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
    CREATE TABLE dbo.Users (
        Id UNIQUEIDENTIFIER NOT NULL,
        DisplayName NVARCHAR(48) NOT NULL,
        Email NVARCHAR(254) NOT NULL,
        PasswordHash VARCHAR(255) NULL,
        GoogleSubject VARCHAR(255) NULL,
        AvatarPublicId VARCHAR(255) NULL,
        AvatarUrl VARCHAR(2048) NULL,
        CreatedAt DATETIME2(3) NOT NULL
        CONSTRAINT DF_Users_CreatedAt DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT PK_Users PRIMARY KEY (Id),
        CONSTRAINT CK_Users_Login CHECK (PasswordHash IS NOT NULL OR GoogleSubject IS NOT NULL)
    );

IF
    NOT EXISTS (
        SELECT 1 FROM sys.indexes
        WHERE name = N'UQ_Users_Email' AND object_id = OBJECT_ID(N'dbo.Users')
    )
    CREATE UNIQUE INDEX UQ_Users_Email
        ON dbo.Users (Email);

IF
    NOT EXISTS (
        SELECT 1 FROM sys.indexes
        WHERE name = N'UQ_Users_GoogleSubject' AND object_id = OBJECT_ID(N'dbo.Users')
    )
    CREATE UNIQUE INDEX UQ_Users_GoogleSubject
        ON dbo.Users (GoogleSubject)
        WHERE GoogleSubject IS NOT NULL;

IF OBJECT_ID(N'dbo.RefreshTokens', N'U') IS NULL
    CREATE TABLE dbo.RefreshTokens (
        TokenHash BINARY(32) NOT NULL,
        UserId UNIQUEIDENTIFIER NOT NULL,
        CreatedAt DATETIME2(3) NOT NULL
        CONSTRAINT DF_RefreshTokens_CreatedAt DEFAULT (SYSUTCDATETIME()),
        ExpiresAt DATETIME2(3) NOT NULL,
        CONSTRAINT PK_RefreshTokens PRIMARY KEY (TokenHash),
        CONSTRAINT FK_RefreshTokens_Users FOREIGN KEY (UserId)
        REFERENCES dbo.Users (Id) ON DELETE CASCADE
    );

IF
    NOT EXISTS (
        SELECT 1 FROM sys.indexes
        WHERE name = N'IX_RefreshTokens_UserId' AND object_id = OBJECT_ID(N'dbo.RefreshTokens')
    )
    CREATE INDEX IX_RefreshTokens_UserId
        ON dbo.RefreshTokens (UserId);

IF COL_LENGTH(N'dbo.PredictHistoryRequests', N'UserId') IS NULL
    ALTER TABLE dbo.PredictHistoryRequests
    ADD UserId UNIQUEIDENTIFIER NULL;

GO

IF OBJECT_ID(N'dbo.FK_PredictHistoryRequests_Users', N'F') IS NULL
    ALTER TABLE dbo.PredictHistoryRequests
    ADD CONSTRAINT FK_PredictHistoryRequests_Users FOREIGN KEY (UserId)
    REFERENCES dbo.Users (Id) ON DELETE SET NULL;

-- Profile page: the user's history and the latest prediction
IF
    NOT EXISTS (
        SELECT 1 FROM sys.indexes
        WHERE
            name = N'IX_PredictHistoryRequests_UserId_CreatedAt'
            AND object_id = OBJECT_ID(N'dbo.PredictHistoryRequests')
    )
    CREATE INDEX IX_PredictHistoryRequests_UserId_CreatedAt
        ON dbo.PredictHistoryRequests (UserId, CreatedAt DESC);

COMMIT TRANSACTION;
