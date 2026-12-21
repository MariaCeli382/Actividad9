const { Router } = require('express');
const { crearModelo } = require('../models/rescate.model');
const { controlador } = require('../controllers/rescate.controller');
module.exports = db => {
  const router = Router();
  const c = controlador(crearModelo(db));
  router.get('/',c.listar);
  router.get('/:id',c.buscar);
  router.post('/',c.crear);
  router.put('/:id',c.actualizar);
  router.delete('/:id',c.eliminar);
  return router;
};
