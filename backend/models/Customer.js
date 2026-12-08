const m=require('mongoose');
module.exports=m.model('Customer',new m.Schema({name:{type:String,required:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true,match:/^\S+@\S+\.\S+$/},password:{type:String,required:true,select:false},phone:String,role:{type:String,enum:['customer','agent','admin'],default:'customer'}},{timestamps:true,collection:'Customer'}));
