exports.wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);exports.fail=(res,code,message)=>res.status(code).json({success:false,message});
