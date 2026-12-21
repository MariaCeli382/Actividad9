require('dotenv').config({quiet:true});
const { connect } = require('./config/db');
const { initAdmin } = require('./services/auth');
const { createApp } = require('./app');
(async ()=>{
  const db=await connect();
  try {
    await initAdmin(db,process.env.ADMIN_USER,process.env.ADMIN_PASSWORD);
    const port=Number(process.env.PORT||3000), host=process.env.HOST||'127.0.0.1';
    const server=createApp(db).listen(port,host,()=>console.log('Huella API: http://'+host+':'+port+' | PostgreSQL conectada'));
    server.on('error',async err=>{console.error(err.message);await db.close();process.exitCode=1;});
    for(const event of ['SIGINT','SIGTERM']) process.once(event,()=>server.close(async()=>{await db.close();process.exit(0);}));
  } catch(err){await db.close();throw err;}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
