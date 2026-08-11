import os
from flask import Flask, jsonify, request
from datetime import datetime
import pyodbc
import re
from flask_cors import CORS

app = Flask(__name__)

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:8100,http://localhost:8080,http://localhost:5173",
    ).split(",")
    if origin.strip()
]

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": CORS_ORIGINS
        }
    }
)

# ---------------------------------------------------------------------------
# Configuração de conexão com o SQL Server
# ---------------------------------------------------------------------------
DB_CONFIG = {
    "server": os.environ["DB_HOST"],
    "database": os.environ["DB_NAME"],
    "port": os.environ["DB_PORT"],
    "user": os.environ["DB_USER"],
    "password": os.environ["DB_PASSWORD"],
    "driver": os.getenv("DB_DRIVER", "{ODBC Driver 18 for SQL Server}"),
}
def conectar_servidor():
    """
    Conecta ao SQL Server sem selecionar um database.
    Usado para verificar/criar o database.
    """

    conn_str = (
        f"DRIVER={DB_CONFIG['driver']};"
        f"SERVER={DB_CONFIG['server']},{DB_CONFIG['port']};"
        f"UID={DB_CONFIG['user']};"
        f"PWD={DB_CONFIG['password']};"
        "TrustServerCertificate=yes;"
    )

    return pyodbc.connect(conn_str)

def criar_database():
    """
    Cria o database caso ele não exista.
    """

    database = DB_CONFIG["database"]

    conn = conectar_servidor()

    # CREATE DATABASE não pode ser executado
    # dentro de uma transação.
    conn.autocommit = True

    cursor = conn.cursor()

    try:

        cursor.execute(
            """
            SELECT name
            FROM sys.databases
            WHERE name = ?
            """,
            database
        )

        if cursor.fetchone():
            print(f"[OK] Database '{database}' já existe.")
            return

        print(f"[CREATE] Criando database '{database}'...")

        cursor.execute(
            f"CREATE DATABASE [{database}]"
        )

        print(f"[OK] Database '{database}' criado.")

    finally:

        cursor.close()
        conn.close()


def conectar():
    """
    Conecta diretamente no database da aplicação.
    """

    conn_str = (
        f"DRIVER={DB_CONFIG['driver']};"
        f"SERVER={DB_CONFIG['server']},{DB_CONFIG['port']};"
        f"DATABASE={DB_CONFIG['database']};"
        f"UID={DB_CONFIG['user']};"
        f"PWD={DB_CONFIG['password']};"
        "TrustServerCertificate=yes;"
    )

    return pyodbc.connect(conn_str)


def executar_sql(cursor, sql):
    """
    Executa um arquivo SQL que pode possuir
    múltiplos batches separados por GO.

    GO não é um comando SQL do SQL Server.
    Ele é interpretado pelo SSMS/sqlcmd.
    """

    batches = re.split(
        r"(?im)^\s*GO\s*(?:--.*)?$",
        sql
    )

    for batch in batches:

        batch = batch.strip()

        if not batch:
            continue

        cursor.execute(batch)


def executar_migrations():

    # Primeiro garante que o database existe.
    criar_database()

    # Agora podemos conectar diretamente no database.
    conn = conectar()
    cursor = conn.cursor()

    try:

        migration_dir = os.path.join(
            os.path.dirname(__file__),
            "migrations"
        )

        if not os.path.exists(migration_dir):

            print(
                f"[ERRO] Pasta de migrations não encontrada: "
                f"{migration_dir}"
            )

            return

        arquivos = sorted(
            arquivo
            for arquivo in os.listdir(migration_dir)
            if arquivo.lower().endswith(".sql")
        )

        print(
            f"Migrations encontradas: {len(arquivos)}"
        )

        for arquivo in arquivos:

            caminho = os.path.join(
                migration_dir,
                arquivo
            )

            print(
                f"[EXEC] Executando migration: {arquivo}"
            )

            with open(
                caminho,
                "r",
                encoding="utf-8"
            ) as file:

                sql = file.read()

            # Executa o SQL separando os batches pelo GO.
            executar_sql(cursor, sql)

            conn.commit()

            print(
                f"[OK] Migration concluída: {arquivo}"
            )

        print(
            "[OK] Todas as migrations foram executadas."
        )

    except Exception as error:

        conn.rollback()

        print(
            f"[ERRO] Erro ao executar migration: {error}"
        )

        raise

    finally:

        cursor.close()
        conn.close()

def conectar():
    """Abre uma nova conexão com o SQL Server via pyodbc."""
    conn_str = (
        f"DRIVER={DB_CONFIG['driver']};"
        f"SERVER={DB_CONFIG['server']};"
        f"DATABASE={DB_CONFIG['database']};"
        f"UID={DB_CONFIG['user']};"
        f"PWD={DB_CONFIG['password']};"
        f"TrustServerCertificate=yes;"
    )
    return pyodbc.connect(conn_str)



def dict_fetchall(cursor):
    """pyodbc não tem cursor(dictionary=True) como mysql.connector.
    Esta função converte as linhas em lista de dicts."""
    columns = [col[0] for col in cursor.description]
    return [dict(zip(columns, row)) for row in cursor.fetchall()]


def dict_fetchone(cursor):
    columns = [col[0] for col in cursor.description]
    row = cursor.fetchone()
    if row is None:
        return None
    return dict(zip(columns, row))


# ---------------------------------------------------------------------------
# Usuários
# ---------------------------------------------------------------------------
@app.route("/api/usuarios", methods=["POST"])
def api_cadastro():
    data = request.json
    nome = data.get("nome")
    email = data.get("email")
    senha = data.get("senha")
    contato = data.get("contato", "")

    if not nome or not email or not senha:
        return jsonify({"status": "erro", "mensagem": "Preencha todos os campos obrigatórios"}), 400

    if len(senha) < 8:
        return jsonify({"status": "erro", "mensagem": "A senha deve ter no mínimo 8 caracteres"}), 400

    conn = conectar()
    cursor = conn.cursor()

    cursor.execute("SELECT id FROM TAB_Usuarios WHERE email = ?", (email,))
    if cursor.fetchone():
        cursor.close()
        conn.close()
        return jsonify({"status": "erro", "mensagem": "Este e-mail já está cadastrado"}), 400

    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # ATENÇÃO: para teste apenas. Em produção, salve a senha com hash
    # (ex: werkzeug.security.generate_password_hash), nunca em texto puro.
    cursor.execute(
        """
        INSERT INTO TAB_Usuarios (nome, senha, email, contato, data_cadastro, situacao, tipo)
        VALUES (?, ?, ?, ?, ?, 'Ativo', 'Comum')
        """,
        (nome, senha, email, contato, now),
    )

    conn.commit()
    cursor.close()
    conn.close()

    return jsonify({"status": "ok"}), 201


@app.route("/api/usuarios", methods=["GET"])
def listar_usuarios():
    conn = conectar()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT id, nome, email, contato, data_cadastro, situacao, tipo
        FROM TAB_Usuarios ORDER BY nome
        """
    )
    data = dict_fetchall(cursor)
    cursor.close()
    conn.close()
    return jsonify({"data": data})


@app.route("/api/usuarios/<int:id>", methods=["GET"])
def obter_usuario(id):
    conn = conectar()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, nome, email, contato, data_cadastro, situacao, tipo FROM TAB_Usuarios WHERE id = ?",
        (id,),
    )
    usuario = dict_fetchone(cursor)
    cursor.close()
    conn.close()
    if not usuario:
        return jsonify({"status": "erro", "mensagem": "Usuário inexistente"}), 404
    return jsonify(usuario)


@app.route("/api/usuarios/<int:id>", methods=["PUT"])
def atualizar_usuario(id):
    data = request.json
    conn = conectar()
    cursor = conn.cursor()
    cursor.execute(
        """
        UPDATE TAB_Usuarios SET nome=?, email=?, contato=?, situacao=?, tipo=?
        WHERE id=?
        """,
        (
            data["nome"],
            data["email"],
            data.get("contato", ""),
            data["situacao"],
            data.get("tipo", "Comum"),
            id,
        ),
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"status": "ok"})


@app.route("/api/usuarios/<int:id>", methods=["DELETE"])
def excluir_usuario(id):
    conn = conectar()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM TAB_Usuarios WHERE id=?", (id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"status": "ok"})


# ---------------------------------------------------------------------------
# Carteiras
# ---------------------------------------------------------------------------
@app.route("/api/carteiras", methods=["GET"])
def listar_carteiras():
    """Sem login: lista TODAS as carteiras cadastradas, sem filtrar por usuário."""
    conn = conectar()
    cursor = conn.cursor()

    sql = """
        SELECT DISTINCT c.*, u.nome AS nome_criador
        FROM TAB_Carteiras c
        JOIN TAB_Usuarios u ON c.id_usuario_criador = u.id
        ORDER BY c.nome
    """
    cursor.execute(sql)
    data = dict_fetchall(cursor)
    cursor.close()
    conn.close()
    return jsonify({"data": data})


@app.route("/api/carteiras", methods=["POST"])
def criar_carteira():
    data = request.json
    usuario_id = data.get("id_usuario_criador")
    if not usuario_id:
        return jsonify({"status": "erro", "mensagem": "id_usuario_criador é obrigatório"}), 400

    conn = conectar()
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO TAB_Carteiras (nome, TipoCarteira, situacao, saldo, id_usuario_criador)
        OUTPUT INSERTED.id
        VALUES (?, ?, 'Ativa', 0.00, ?)
        """,
        (data["nome"], data.get("TipoCarteira", "Comum"), usuario_id),
    )
    new_id = cursor.fetchone()[0]
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"status": "ok", "id": new_id}), 201


@app.route("/api/carteiras/<int:id>", methods=["GET"])
def obter_carteira(id):
    conn = conectar()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT c.*, u.nome AS nome_criador
        FROM TAB_Carteiras c
        JOIN TAB_Usuarios u ON c.id_usuario_criador = u.id
        WHERE c.id = ?
        """,
        (id,),
    )
    carteira = dict_fetchone(cursor)
    cursor.close()
    conn.close()
    if not carteira:
        return jsonify({"status": "erro", "mensagem": "Carteira não encontrada"}), 404
    return jsonify(carteira)


@app.route("/api/carteiras/<int:id>", methods=["PUT"])
def atualizar_carteira(id):
    data = request.json
    conn = conectar()
    cursor = conn.cursor()

    cursor.execute(
        """
        UPDATE TAB_Carteiras SET nome=?, TipoCarteira=?, situacao=?
        WHERE id=?
        """,
        (data["nome"], data.get("TipoCarteira", "Comum"), data["situacao"], id),
    )

    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"status": "ok"})



# ---------------------------------------------------------------------------
# Despesas
# ---------------------------------------------------------------------------
@app.route("/api/despesas", methods=["GET"])
def listar_despesas():
    carteira_id = request.args.get("carteira_id")
    if not carteira_id:
        return jsonify({"status": "erro", "mensagem": "carteira_id é obrigatório"}), 400

    conn = conectar()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT d.*, u.nome AS nome_criador
        FROM TAB_Despesas d
        JOIN TAB_Usuarios u ON d.id_criador = u.id
        WHERE d.Id_carteira = ?
        ORDER BY d.data_lancamento DESC
        """,
        (carteira_id,),
    )
    data = dict_fetchall(cursor)

    cursor.execute(
        """
        SELECT
            COALESCE(SUM(CASE WHEN tipo = 'Entrada' THEN valor ELSE 0 END), 0) AS total_entradas,
            COALESCE(SUM(CASE WHEN tipo = 'Saida' THEN valor ELSE 0 END), 0) AS total_saidas
        FROM TAB_Despesas WHERE Id_carteira = ?
        """,
        (carteira_id,),
    )
    totais = dict_fetchone(cursor)
    cursor.close()
    conn.close()

    saldo = float(totais["total_entradas"]) - float(totais["total_saidas"])

    return jsonify(
        {
            "data": data,
            "total_entradas": float(totais["total_entradas"]),
            "total_saidas": float(totais["total_saidas"]),
            "saldo": saldo,
        }
    )


@app.route("/api/despesas", methods=["POST"])
def criar_despesa():
    """Sem login: id_criador vem do corpo da requisição."""
    data = request.json
    usuario_id = data.get("id_criador")
    if not usuario_id:
        return jsonify({"status": "erro", "mensagem": "id_criador é obrigatório"}), 400

    conn = conectar()
    cursor = conn.cursor()

    data_lancamento_str = data.get("data_lancamento")
    if data_lancamento_str:
        data_only = data_lancamento_str[:10]  # pega só "YYYY-MM-DD"
        data_lancamento = datetime.strptime(data_only, "%Y-%m-%d").strftime("%Y-%m-%d 00:00:00")
    else:
        data_lancamento = datetime.now().strftime("%Y-%m-%d 00:00:00")

    cursor.execute(
        """
        INSERT INTO TAB_Despesas (tipo, descricao, valor, categoria, data_lancamento, id_criador, Id_carteira)
        OUTPUT INSERTED.id
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            data["tipo"],
            data.get("descricao", ""),
            data["valor"],
            data["categoria"],
            data_lancamento,
            usuario_id,
            data["Id_carteira"],
        ),
    )
    new_id = cursor.fetchone()[0]
    conn.commit()

    cursor.execute(
        """
        UPDATE TAB_Carteiras SET saldo = (
            SELECT COALESCE(SUM(CASE WHEN tipo = 'Entrada' THEN valor ELSE 0 END), 0) -
                   COALESCE(SUM(CASE WHEN tipo = 'Saida' THEN valor ELSE 0 END), 0)
            FROM TAB_Despesas WHERE Id_carteira = ?
        ) WHERE id = ?
        """,
        (data["Id_carteira"], data["Id_carteira"]),
    )

    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"status": "ok", "id": new_id}), 201


@app.route("/api/despesas/<int:id>", methods=["PUT"])
def atualizar_despesa(id):
    data = request.json
    conn = conectar()
    cursor = conn.cursor()

    data_lancamento_str = data.get("data_lancamento")
    if data_lancamento_str:
        data_only = data_lancamento_str[:10]  # pega só "YYYY-MM-DD"
        data_lancamento = datetime.strptime(data_only, "%Y-%m-%d").strftime("%Y-%m-%d 00:00:00")
    else:
        data_lancamento = datetime.now().strftime("%Y-%m-%d 00:00:00")
 
    cursor.execute(
        """
        UPDATE TAB_Despesas SET tipo=?, descricao=?, valor=?, categoria=?, data_lancamento=?
        WHERE id=?
        """,
        (data["tipo"], data.get("descricao", ""), data["valor"], data["categoria"], data_lancamento, id),
    )


    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"status": "ok"})


@app.route("/api/despesas/<int:id>", methods=["DELETE"])
def excluir_despesa(id):
    conn = conectar()
    cursor = conn.cursor()

    cursor.execute("SELECT Id_carteira FROM TAB_Despesas WHERE id=?", (id,))
    despesa = cursor.fetchone()
    if despesa:
        carteira_id = despesa[0]
    else:
        cursor.close()
        conn.close()
        return jsonify({"status": "erro", "mensagem": "Despesa não encontrada"}), 404

    cursor.execute("DELETE FROM TAB_Despesas WHERE id=?", (id,))
    conn.commit()

    cursor.execute(
        """
        UPDATE TAB_Carteiras SET saldo = (
            SELECT COALESCE(SUM(CASE WHEN tipo = 'Entrada' THEN valor ELSE 0 END), 0) -
                   COALESCE(SUM(CASE WHEN tipo = 'Saida' THEN valor ELSE 0 END), 0)
            FROM TAB_Despesas WHERE Id_carteira = ?
        ) WHERE id = ?
        """,
        (carteira_id, carteira_id),
    )
    conn.commit()

    cursor.close()
    conn.close()
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    executar_migrations()
    debug = os.getenv("DEBUG", "false").lower() in {"1", "true", "yes", "on"}
    app.run(
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", "5000")),
        debug=debug,
    )