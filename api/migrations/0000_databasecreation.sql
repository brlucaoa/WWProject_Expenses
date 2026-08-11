IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'WWProject')
BEGIN
    CREATE DATABASE WWProject;
END
GO

USE WWProject;
GO