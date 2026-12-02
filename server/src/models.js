import mongoose from "mongoose";
const {Schema,model}=mongoose;
const productSchema=new Schema({
 name:{type:String,required:true,trim:true},sku:{type:String,required:true,unique:true,uppercase:true,trim:true},
 category:{type:String,default:"Automotive Tape"},tapeType:{type:String,default:"Adhesive"},
 widthMm:{type:Number,min:0,default:24},thicknessMm:{type:Number,min:0,default:.15},brand:{type:String,default:"Motobond"},
 standardRollLength:{type:Number,min:.001,default:50},purchasePrice:{type:Number,min:0,default:120},
 sellingPrice:{type:Number,min:0,default:160},minimumStockMetres:{type:Number,min:0,default:100},active:{type:Boolean,default:true}
},{timestamps:true});
const vendorSchema=new Schema({name:{type:String,required:true,trim:true},contactName:String,email:String,phone:String,address:String,active:{type:Boolean,default:true}},{timestamps:true});
const rollSchema=new Schema({
 rollId:{type:String,required:true,unique:true,index:true},product:{type:Schema.Types.ObjectId,ref:"Product",required:true,index:true},
 vendor:{type:Schema.Types.ObjectId,ref:"Vendor"},purchase:{type:Schema.Types.ObjectId,ref:"Purchase"},
 originalLength:{type:Number,required:true,min:0},remainingLength:{type:Number,required:true,min:0},
 writtenOffLength:{type:Number,default:0,min:0},status:{type:String,enum:["available","empty","damaged"],default:"available",index:true},
 receivedAt:{type:Date,default:Date.now},notes:String
},{timestamps:true});
const purchaseSchema=new Schema({purchaseRef:{type:String,required:true,unique:true},vendor:{type:Schema.Types.ObjectId,ref:"Vendor",required:true},
 product:{type:Schema.Types.ObjectId,ref:"Product",required:true},rollCount:{type:Number,required:true,min:1},
 lengthPerRoll:{type:Number,required:true,min:.001},unitPrice:{type:Number,min:0,default:0},totalAmount:{type:Number,min:0,default:0},receivedAt:{type:Date,default:Date.now}},{timestamps:true});
const transactionSchema=new Schema({type:{type:String,enum:["receipt","cut","damage","adjustment"],required:true},
 product:{type:Schema.Types.ObjectId,ref:"Product",required:true},roll:{type:Schema.Types.ObjectId,ref:"Roll"},rollId:String,
 vendor:{type:Schema.Types.ObjectId,ref:"Vendor"},purchase:{type:Schema.Types.ObjectId,ref:"Purchase"},
 lengthMetres:{type:Number,required:true},beforeLength:Number,afterLength:Number,note:String,occurredAt:{type:Date,default:Date.now}},{timestamps:true});
const counterSchema=new Schema({_id:String,seq:{type:Number,default:0}});
const enquirySchema=new Schema({name:{type:String,required:true},email:{type:String,required:true},company:String,message:{type:String,required:true},createdAt:{type:Date,default:Date.now}});
export const Product=mongoose.models.Product||model("Product",productSchema);
export const Vendor=mongoose.models.Vendor||model("Vendor",vendorSchema);
export const Roll=mongoose.models.Roll||model("Roll",rollSchema);
export const Purchase=mongoose.models.Purchase||model("Purchase",purchaseSchema);
export const Transaction=mongoose.models.Transaction||model("Transaction",transactionSchema);
export const Counter=mongoose.models.Counter||model("Counter",counterSchema);
export const Enquiry=mongoose.models.Enquiry||model("Enquiry",enquirySchema);
export async function nextRollId(){const c=await Counter.findByIdAndUpdate("roll",{$inc:{seq:1}},{upsert:true,new:true});return `MB-ROLL-${String(c.seq).padStart(6,"0")}`;}
