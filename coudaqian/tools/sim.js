const fs=require('fs'),vm=require('vm');const ctx={console,Math,module:undefined};vm.createContext(ctx);
for(const f of['big.js','data.js','core.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8').replace(/^const /gm,'var ').replace(/^let /gm,'var '),ctx);
vm.runInContext(fs.readFileSync(__dirname+'/'+(process.argv[2]||"bot.js")+'','utf8'),ctx);
