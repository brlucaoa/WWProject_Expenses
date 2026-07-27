-- =============================================================================
-- ControleFinanceiroPessoal - Script de criação para SQL Server (T-SQL)
-- Convertido do script original em MySQL
-- =============================================================================

-- Cria o banco apenas se ele ainda não existir
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'ControleFinanceiroPessoal')
BEGIN
    CREATE DATABASE ControleFinanceiroPessoal;
END
GO

USE ControleFinanceiroPessoal;
GO

-- -----------------------------------------------------------------------------
-- TAB_Usuarios
-- -----------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.TAB_Usuarios', N'U') IS NULL
BEGIN
    CREATE TABLE TAB_Usuarios
    (
        id              INT IDENTITY(1,1) PRIMARY KEY,
        nome            VARCHAR(100) NOT NULL,
        senha           VARCHAR(512) NOT NULL,
        email           VARCHAR(100) NOT NULL UNIQUE,
        contato         VARCHAR(11) NULL,
        data_cadastro   DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        situacao        VARCHAR(10) NOT NULL DEFAULT 'Ativo'
                            CONSTRAINT CK_Usuarios_Situacao CHECK (situacao IN ('Ativo', 'Inativo')),
        tipo            VARCHAR(10) NOT NULL DEFAULT 'Comum'
                            CONSTRAINT CK_Usuarios_Tipo CHECK (tipo IN ('Comum', 'Admin'))
    );
END
GO

-- -----------------------------------------------------------------------------
-- TAB_Carteiras
-- -----------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.TAB_Carteiras', N'U') IS NULL
BEGIN
    CREATE TABLE TAB_Carteiras
    (
        id                  INT IDENTITY(1,1) PRIMARY KEY,
        nome                VARCHAR(100) NOT NULL,
        TipoCarteira        VARCHAR(20) NOT NULL DEFAULT 'Comum'
                                CONSTRAINT CK_Carteiras_Tipo CHECK (TipoCarteira IN ('Comum')),
        situacao            VARCHAR(10) NOT NULL DEFAULT 'Ativa'
                                CONSTRAINT CK_Carteiras_Situacao CHECK (situacao IN ('Ativa', 'Inativa')),
        saldo               DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        id_usuario_criador  INT NOT NULL,
        CONSTRAINT FK_Carteiras_Usuario FOREIGN KEY (id_usuario_criador)
            REFERENCES TAB_Usuarios(id)
    );
END
GO

-- -----------------------------------------------------------------------------
-- TAB_Despesas
-- -----------------------------------------------------------------------------
IF OBJECT_ID(N'dbo.TAB_Despesas', N'U') IS NULL
BEGIN
    CREATE TABLE TAB_Despesas
    (
        id                  INT IDENTITY(1,1) PRIMARY KEY,
        tipo                VARCHAR(10) NOT NULL
                                CONSTRAINT CK_Despesas_Tipo CHECK (tipo IN ('Entrada', 'Saida')),
        descricao           VARCHAR(100) NULL,
        valor               DECIMAL(10,2) NOT NULL,
        categoria           VARCHAR(50) NOT NULL,
        data_lancamento     DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        id_criador          INT NOT NULL,
        Id_carteira         INT NOT NULL,
        CONSTRAINT FK_Despesas_Usuario FOREIGN KEY (id_criador)
            REFERENCES TAB_Usuarios(id),
        CONSTRAINT FK_Despesas_Carteira FOREIGN KEY (Id_carteira)
            REFERENCES TAB_Carteiras(id)
    );
END
GO