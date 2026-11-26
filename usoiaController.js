
const db = require("../config/db");

const tabela = "usoia";
const chave = "id";
const colunas = ["id","usuarioId","sistema","tipo","finalidade","tecnologia","nivelRisco","revisaoHumana"];

const q = String.fromCharCode(96);

function tratarErro(res, erro) {
    console.error(erro);
    res.status(500).json({ erro: "Erro no banco de dados." });
}

// LISTAR
exports.listar = async (req, res) => {
    try {
        const [dados] = await db.query("SELECT * FROM " + q + tabela + q);
        res.json(dados);
    } catch (erro) {
        tratarErro(res, erro);
    }
};

// BUSCAR
exports.buscar = async (req, res) => {
    try {
        const sql = "SELECT * FROM " + q + tabela + q +
            " WHERE " + q + chave + q + " = ?";

        const [dados] = await db.query(sql, [req.params.id]);

        if (dados.length === 0) {
            return res.status(404).json({ erro: "Não encontrado." });
        }

        res.json(dados[0]);
    } catch (erro) {
        tratarErro(res, erro);
    }
};

// CADASTRAR
exports.criar = async (req, res) => {
    try {
        const campos = Object.keys(req.body).filter(
            c => colunas.includes(c) && c !== chave
        );

        if (campos.length === 0) {
            return res.status(400).json({ erro: "Dados inválidos." });
        }

        const valores = campos.map(c => req.body[c]);

        const sql = "INSERT INTO " + q + tabela + q +
            " (" + campos.map(c => q + c + q).join(", ") + ")" +
            " VALUES (" + campos.map(() => "?").join(", ") + ")";

        const [resultado] = await db.query(sql, valores);

        res.status(201).json({
            mensagem: "Cadastrado com sucesso!",
            id: resultado.insertId
        });
    } catch (erro) {
        tratarErro(res, erro);
    }
};

// ATUALIZAR
exports.atualizar = async (req, res) => {
    try {
        const campos = Object.keys(req.body).filter(
            c => colunas.includes(c) && c !== chave
        );

        if (campos.length === 0) {
            return res.status(400).json({ erro: "Dados inválidos." });
        }

        const set = campos.map(
            c => q + c + q + " = ?"
        ).join(", ");

        const valores = campos.map(c => req.body[c]);
        valores.push(req.params.id);

        const sql = "UPDATE " + q + tabela + q +
            " SET " + set +
            " WHERE " + q + chave + q + " = ?";

        const [resultado] = await db.query(sql, valores);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: "Não encontrado." });
        }

        res.json({ mensagem: "Atualizado com sucesso!" });
    } catch (erro) {
        tratarErro(res, erro);
    }
};

// EXCLUIR
exports.excluir = async (req, res) => {
    try {
        const sql = "DELETE FROM " + q + tabela + q +
            " WHERE " + q + chave + q + " = ?";

        const [resultado] = await db.query(sql, [req.params.id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: "Não encontrado." });
        }

        res.json({ mensagem: "Excluído com sucesso!" });
    } catch (erro) {
        tratarErro(res, erro);
    }
};
