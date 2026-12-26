const {defineConfig}=require('cypress')
module.exports=defineConfig({video:false,defaultCommandTimeout:30000,e2e:{baseUrl:'http://127.0.0.1:4296', supportFile:false}})
