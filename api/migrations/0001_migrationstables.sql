IF NOT EXISTS (
    SELECT *
    FROM sys.tables
    WHERE name = 'TAB_Migrations'
)
    BEGIN
            CREATE TABLE TAB_Migrations (
                id INT IDENTITY(1,1) PRIMARY KEY,
                migration VARCHAR(255) NOT NULL UNIQUE,
                executed_at DATETIME NOT NULL DEFAULT GETDATE()
            )
        END