const { validar } = require('../models/rescate.model');
function idValido(req) {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isInteger(id) || id < 1 || id > 2147483647) throw Object.assign(new Error('ID inválido.'),{status:400});
  return id;
}
function existe(data) {
  if (!data) throw Object.assign(new Error('Rescate no encontrado.'),{status:404});
  return data;
}
function controlador(modelo) {
  return {
    listar: async (_,res) => res.json(await modelo.listar()),
    buscar: async (req,res) => res.json(existe(await modelo.buscar(idValido(req)))),
    crear: async (req,res) => {
      const data = await modelo.crear(validar(req.body));
      res.location('/rescates/'+data.id).status(201).json(data);
    },
    actualizar: async (req,res) => res.json(existe(await modelo.actualizar(idValido(req),validar(req.body,true)))),
    eliminar: async (req,res) => {
      const data = existe(await modelo.eliminar(idValido(req)));
      res.json({mensaje:'Rescate eliminado',id:data.id});
    }
  };
}
module.exports = { controlador };
