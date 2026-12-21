const fs=require('node:fs');
const {randomBytes}=require('node:crypto');
if(fs.existsSync('.env')) { console.log('.env ya existe. Revise sus variables.');process.exit(0); }
const password=randomBytes(18).toString('base64url');
fs.writeFileSync('.env','PORT=3000\nHOST=127.0.0.1\nDB_PATH=./data/huella\nADMIN_USER=maria\nADMIN_PASSWORD='+password+'\n',{mode:0o600,flag:'wx'});
console.log('Configuración creada en .env. Abra ese archivo localmente para consultar su usuario y contraseña. No lo comparta.');
