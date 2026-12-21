const { randomBytes, createHash, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const derive = promisify(scrypt);
const hashToken = token => createHash('sha256').update(token).digest('hex');
async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt+':'+(await derive(password,salt,64)).toString('hex');
}
async function verify(password, stored) {
  const [salt,hash] = stored.split(':');
  return timingSafeEqual(await derive(password,salt,64),Buffer.from(hash,'hex'));
}
async function initAdmin(db, usuario, password) {
  if (!usuario || usuario.length > 80 || !password || password.length < 12 || password === 'CAMBIAR_ANTES_DE_INICIAR') throw new Error('Configure ADMIN_USER y ADMIN_PASSWORD (mínimo 12 caracteres; no use el ejemplo).');
  await db.query('INSERT INTO usuarios(usuario,password_hash) VALUES($1,$2) ON CONFLICT(usuario) DO NOTHING',[usuario,await hashPassword(password)]);
}
function auth(db) {
  const unauthorized = res => res.status(401).json({error:'Credenciales o sesión inválidas.'});
  return {
    login: async (req,res) => {
      const { usuario, password } = req.body || {};
      if (typeof usuario !== 'string' || typeof password !== 'string' || usuario.length > 80 || password.length > 256) return unauthorized(res);
      const u = (await db.query('SELECT * FROM usuarios WHERE usuario=$1',[usuario])).rows[0];
      if (!(await verify(password,u?.password_hash || '00000000000000000000000000000000:'+ '0'.repeat(128))) || !u) return unauthorized(res);
      const token = randomBytes(32).toString('hex');
      await db.query('DELETE FROM sesiones WHERE expira_en<=now()');
      await db.query("INSERT INTO sesiones(token_hash,usuario_id,expira_en) VALUES($1,$2,now()+interval '8 hours')",[hashToken(token),u.id]);
      res.json({token,tipo:'Bearer',expira_en_segundos:28800});
    },
    requireAuth: async (req,res,next) => {
      const token = req.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1];
      if (!token) return unauthorized(res);
      const hash = hashToken(token);
      if (!(await db.query('SELECT usuario_id FROM sesiones WHERE token_hash=$1 AND expira_en>now()',[hash])).rows.length) return unauthorized(res);
      req.tokenHash=hash;
      next();
    },
    logout: async (req,res) => {
      await db.query('DELETE FROM sesiones WHERE token_hash=$1',[req.tokenHash]);
      res.json({mensaje:'Sesión cerrada'});
    }
  };
}
module.exports = { auth, initAdmin };
