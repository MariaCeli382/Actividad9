const express = require('express');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const path = require('node:path');
const rescates = require('./routes/rescate.routes');
const { auth } = require('./services/auth');
function createApp(db) {
  const app = express(), a = auth(db);
  app.disable('x-powered-by');
  if(process.env.TRUST_PROXY==='1') app.set('trust proxy',1);
  app.use(helmet({contentSecurityPolicy:{directives:{upgradeInsecureRequests:null}},strictTransportSecurity:false}));
  // Allow only the explicitly configured client origins; Vite proxies local requests.
  const origins = new Set((process.env.CORS_ORIGINS || '').split(',').map(v=>v.trim()).filter(Boolean));
  app.use((req,res,next)=>{
    const origin=req.get('origin');
    if(origin && origins.has(origin)){
      res.vary('Origin');
      res.set('Access-Control-Allow-Origin',origin);
      res.set('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS');
      res.set('Access-Control-Allow-Headers','Content-Type,Authorization');
      if(req.method==='OPTIONS')return res.sendStatus(204);
    }
    if(req.method==='OPTIONS' && origin)return res.sendStatus(403);
    next();
  });
  app.use(express.json({limit:'32kb'}));
  app.use('/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Demasiadas solicitudes. Intente más tarde.'}}));
  app.get('/health',async (_,res)=>{
    await db.query('SELECT 1');
    res.json({estado:'OK',base_de_datos:'PostgreSQL conectada'});
  });
  app.post('/auth/login',a.login);
  app.post('/auth/logout',a.requireAuth,a.logout);
  app.use('/rescates',a.requireAuth,rescates(db));
  app.use('/demo',express.static(path.resolve(__dirname,'../../frontend/legacy')));
  app.use((_,res)=>res.status(404).json({error:'Ruta no encontrada.'}));
  app.use((err,req,res,next)=>{
    const status=err.status>=400 && err.status<500 ? err.status : 500;
    if(status===500) console.error(err.message);
    res.status(status).json({error:status===500?'Error interno del servidor.':err.type==='entity.parse.failed'?'JSON inválido.':err.message});
  });
  return app;
}
module.exports = { createApp };
