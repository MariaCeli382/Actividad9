const campos = ['titulo', 'descripcion', 'categoria', 'urgencia', 'estado'];
const opciones = {
  categoria: ['Perro','Gato','Silvestre'],
  urgencia: ['Alta','Media','Baja'],
  estado: ['Rescatado','En Tratamiento','En Adopción','Adoptado']
};
function validar(body, parcial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw Object.assign(new Error('Se requiere un objeto JSON.'), { status: 400 });
  const data = {};
  if (Object.keys(body).some(k => !campos.includes(k))) throw Object.assign(new Error('Campos no permitidos.'), { status: 400 });
  for (const campo of campos) {
    if (parcial && !(campo in body)) continue;
    const valor = typeof body[campo] === 'string' ? body[campo].trim() : '';
    const max = campo === 'descripcion' ? 2000 : 120;
    if (!valor || valor.length > max || (opciones[campo] && !opciones[campo].includes(valor))) {
      throw Object.assign(new Error('Valor inválido para ' + campo + (opciones[campo] ? ': ' + opciones[campo].join(', ') : '')), { status: 400 });
    }
    data[campo] = valor;
  }
  if (!Object.keys(data).length) throw Object.assign(new Error('Proporcione al menos un campo.'), { status: 400 });
  return data;
}
// Las entradas se pasan siempre como parámetros SQL, nunca se concatenan.
function crearModelo(db) {
  const one = async (sql, params) => (await db.query(sql, params)).rows[0] || null;
  return {
    listar: async () => (await db.query('SELECT * FROM rescates ORDER BY id')).rows,
    buscar: id => one('SELECT * FROM rescates WHERE id=$1', [id]),
    crear: d => one('INSERT INTO rescates(titulo,descripcion,categoria,urgencia,estado) VALUES($1,$2,$3,$4,$5) RETURNING *', campos.map(k => d[k])),
    actualizar: (id,d) => {
      const keys = campos.filter(k => Object.hasOwn(d,k));
      const set = keys.map((k,i) => k+'=$'+(i+1)).join(',');
      return one('UPDATE rescates SET '+set+', actualizado_en=now() WHERE id=$'+(keys.length+1)+' RETURNING *', [...keys.map(k=>d[k]),id]);
    },
    eliminar: id => one('DELETE FROM rescates WHERE id=$1 RETURNING id',[id])
  };
}
module.exports = { crearModelo, validar };
