const express = require("express");
const router = express.Router();
const moment = require("moment");
moment.locale('pt-br');

const { body, validationResult } = require("express-validator");

//requisição o Models
//usar chaves para envolver o objeto
const { tarefasModel } = require("../models/tarefasModel");

const validarTarefa = [
  body("tarefa")
    .isLength({ min: 5, max: 45 })
    .withMessage("Nome deve ter entre 5 e 45 caracteres"),

  body("prazo")
    .isDate()
    .withMessage("Data inválida")
    .custom((value) => {
      const hoje = new Date().setHours(0,0,0,0);
      const data = new Date(value).setHours(0,0,0,0);
      if (data < hoje) {
        throw new Error("Prazo não pode ser no passado");
      }
      return true;
    }),

  body("situacao")
    .isInt({ min: 0, max: 4 })
    .withMessage("Situação inválida"),
];

router.get("/", async (req, res) => {
    res.locals.moment = moment;
    try {
        const lista = await tarefasModel.findAll();
        res.render("pages/index", { linhasTabela: lista });
    } catch (error) {
        console.log(error);
    }
});


router.get("/nova-tarefa", (req, res)=>{
    res.locals.moment = moment
    res.render("pages/cadastro", {
        tarefa:{id_tarefa:"", nome_tarefa:"", prazo_tarefa:"",
        situacao_tarefa:1,status:1},
        tituloAba:"Nova Tarefa", 
        tituloPagina: "Inserção de Tarefa", id_tarefa:"0"
    });
});

router.get("/editar", async (req,res)=>{
    res.locals.moment = moment;

    const id = req.query.id;

    if (!id) {
        return res.redirect("/"); 
    }

    try{
        const dadosTarefa = await tarefasModel.findById(id);

        res.render("pages/cadastro", {
            tarefa: dadosTarefa[0],
            tituloAba:"Edição de Tarefa", 
            tituloPagina: "Alteração de Tarefa",
            id_tarefa:id
        });

    }catch(erro){
        console.log(erro);
    }
});

router.post("/nova-tarefa", validarTarefa, async (req, res) => {

    const erros = validationResult(req);

    if (!erros.isEmpty()) {
        res.locals.moment = moment;

        return res.render("pages/cadastro", {
            tarefa: {
                ...req.body,
                nome_tarefa: req.body.tarefa,
                prazo_tarefa: req.body.prazo,
                situacao_tarefa: req.body.situacao
            },
            erros: erros.array(),
            tituloAba: "Erro",
            tituloPagina: "Corrigir dados",
            id_tarefa: 0
        });
    }

    let dadosInsert = {
        nome: req.body.tarefa,
        prazo: req.body.prazo,
        situacao: req.body.situacao
    };

    try {
        await tarefasModel.create(dadosInsert);
        res.redirect("/");
    } catch (erro) {
        console.log(erro);
    }
});

router.get("/teste-create", async (req, res) => {

    let dadosInsert = {
        nome: "remover virus do PC 2 do 2B",
        prazo: "2026-04-10"
    }
    try {
        const resultInsert =
            await tarefasModel.create(dadosInsert);

        console.log(resultInsert);
        res.send("insert realizado");
    } catch (erro) {
        console.log(erro);
    }

});

router.get("/teste-delete", async (req, res) => {
    try {
        const id = req.query.id; 

        const resultado = await tarefasModel.delete(id);

        console.log(resultado);
        res.redirect("/"); 
    } catch (erro) {
        console.log(erro);
        res.status(500).send("Erro ao deletar");
    }
});

router.get("/teste-delete-logico", async (req, res) => {
    try {
        const id = req.query.id;

        const resultado = await tarefasModel.deleteLogico(id);

        console.log(resultado);
        res.redirect("/");
    } catch (erro) {
        console.log(erro);
    }
});

module.exports = router;