const m=require('mongoose');
module.exports=m.model('Hub',new m.Schema({name:{type:String,required:true},city:{type:String,required:true},pincode:{type:String,required:true,match:/^\d{6}$/},isOperational:{type:Boolean,default:true}},{timestamps:true,collection:'Hub'}));
