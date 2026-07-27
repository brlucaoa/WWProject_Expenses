# CONTROLE FINANCEIRO PESSOAL  - Ionic + React + SQLServer + Python

App com objetivo de registrar despesas pessoais, criando carteiras e despesas.

## Ionic + React

Projeto com Ionic e React com utilização de Tabs e permitindo a navegação em tempo real pelo app.

## API Python com Flask se conectando no SQLServer

API utilizando Flask e conectando-se ao SQLServer. CRUD básico das tabelas para testar a aplicação apenas
Métodos:
### URL main:
{url}:{port}/api

### Carteiras
GET /carteiras;
GET /carteiras/{id};
POST  /carteiras
PUT /carteiras/{id}

### Despesas
GET /despesas;
GET /despesas/{id};
POST /despesa;
PUT /despesa/{id};
DELETE /despesa/{id}

## Usuarios
GET /usuarios;
GET /usuarios/{id};
PUT /usuarios/{id};

## Instalação

### Requisitos node.js, SQLServer, Python;
### Front End
#### npm install -g @ionic/cli
#### ionic serve
### Back End
#### pip install Flask
#### Flask run

