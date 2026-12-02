import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import {Product,Vendor,Roll,Purchase,Transaction,Enquiry,nextRollId} from "./models.js";
import {round3,validateCut} from "./logic.js";
dotenv.config();
const app=express(); app.use(cors({origin:process.env.CLIENT_URL||true})); app.use(express.json({limit:"1mb"}));
const asyncRoute=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const csv=v=>`"${String(v??"").replaceAll('"','""')}"`;
app.get("/api/health",(req,res)=>res.json({ok:true,service:"Motobond Inventory API"}));
app.get("/api/products",asyncRoute(async(req,res)=>{
 const f={}; if(req.query.search)f.$or=[{name:{$regex:req.query.search,$options:"i"}},{sku:{$regex:req.query.search,$options:"i"}}];
 if(req.query.active!=="all")f.active=true;
 const list=await Product.find(f).sort({name:1}).lean(),ids=list.map(p=>p._id);
 const stats=await Roll.aggregate([{$match:{product:{$in:ids},status:"available"}},{$group:{_id:"$product",rolls:{$sum:1},metres:{$sum:"$remainingLength"}}}]);
 const map=new Map(stats.map(x=>[String(x._id),x]));res.json(list.map(p=>({...p,stock:map.get(String(p._id))||{rolls:0,metres:0}})));
}));
app.post("/api/products",asyncRoute(async(req,res)=>res.status(201).json(await Product.create(req.body))));
app.put("/api/products/:id",asyncRoute(async(req,res)=>{const p=await Product.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!p)return res.status(404).json({message:"Product not found"});res.json(p);}));
app.patch("/api/products/:id/deactivate",asyncRoute(async(req,res)=>{const p=await Product.findByIdAndUpdate(req.params.id,{active:false},{new:true});if(!p)return res.status(404).json({message:"Product not found"});res.json(p);}));
app.get("/api/vendors",asyncRoute(async(req,res)=>res.json(await Vendor.find({active:true}).sort({name:1}).lean())));
app.post("/api/vendors",asyncRoute(async(req,res)=>res.status(201).json(await Vendor.create(req.body))));
app.get("/api/rolls",asyncRoute(async(req,res)=>{
 const f={};if(req.query.product)f.product=req.query.product;if(req.query.status)f.status=req.query.status;
 if(req.query.search)f.rollId={$regex:req.query.search,$options:"i"};
 res.json(await Roll.find(f).populate("product","name sku category").populate("vendor","name").sort({createdAt:-1}).limit(1000).lean());
}));
app.post("/api/stock/receive",asyncRoute(async(req,res)=>{
 const {productId,vendorId,note=""}=req.body,count=Number(req.body.rollCount),length=Number(req.body.lengthPerRoll),price=Number(req.body.unitPrice||0);
 if(!mongoose.isValidObjectId(productId)||!mongoose.isValidObjectId(vendorId))return res.status(400).json({message:"Select a valid product and vendor."});
 if(!Number.isInteger(count)||count<1||count>500||!Number.isFinite(length)||length<=0||!Number.isFinite(price)||price<0)return res.status(400).json({message:"Enter valid roll count, length and price."});
 const product=await Product.findOne({_id:productId,active:true}),vendor=await Vendor.findOne({_id:vendorId,active:true});
 if(!product||!vendor)return res.status(404).json({message:"Active product or vendor not found."});
 const purchase=await Purchase.create({purchaseRef:`PO-${Date.now()}-${Math.floor(Math.random()*900+100)}`,vendor:vendor._id,product:product._id,rollCount:count,lengthPerRoll:round3(length),unitPrice:price,totalAmount:round3(count*price)});
 const created=[];
 for(let i=0;i<count;i++){const roll=await Roll.create({rollId:await nextRollId(),product:product._id,vendor:vendor._id,purchase:purchase._id,originalLength:round3(length),remainingLength:round3(length),status:"available",notes:note});created.push(roll);
 await Transaction.create({type:"receipt",product:product._id,roll:roll._id,rollId:roll.rollId,vendor:vendor._id,purchase:purchase._id,lengthMetres:round3(length),beforeLength:0,afterLength:round3(length),note:note||`Received from ${vendor.name}`});}
 res.status(201).json({purchase,rollsCreated:created.length});
}));
app.post("/api/rolls/:id/cut",asyncRoute(async(req,res)=>{
 const amount=Number(req.body.lengthMetres);const roll=await Roll.findById(req.params.id);
 if(!roll)return res.status(404).json({message:"Roll not found."});if(roll.status!=="available")return res.status(400).json({message:"Only available rolls can be cut."});
 const check=validateCut(roll.remainingLength,amount);if(!check.ok)return res.status(400).json({message:check.reason});
 const before=roll.remainingLength,after=check.remaining;
 const updated=await Roll.findOneAndUpdate({_id:roll._id,status:"available",remainingLength:{$gte:amount}},{$set:{remainingLength:after,status:after<=0?"empty":"available"}},{new:true});
 if(!updated)return res.status(409).json({message:"Roll changed during this request. Refresh and try again."});
 try{await Transaction.create({type:"cut",product:roll.product,roll:roll._id,rollId:roll.rollId,vendor:roll.vendor,lengthMetres:round3(amount),beforeLength:before,afterLength:after,note:req.body.note||"Tape cut for operational use"});}
 catch(e){await Roll.updateOne({_id:roll._id,remainingLength:after},{$set:{remainingLength:before,status:"available"}});throw e;}
 res.json(updated);
}));
app.post("/api/rolls/:id/damage",asyncRoute(async(req,res)=>{
 const roll=await Roll.findById(req.params.id);if(!roll)return res.status(404).json({message:"Roll not found."});
 if(roll.status!=="available")return res.status(400).json({message:"Only available rolls can be written off."});
 const before=roll.remainingLength;roll.writtenOffLength=round3(roll.writtenOffLength+before);roll.remainingLength=0;roll.status="damaged";await roll.save();
 await Transaction.create({type:"damage",product:roll.product,roll:roll._id,rollId:roll.rollId,vendor:roll.vendor,lengthMetres:before,beforeLength:before,afterLength:0,note:req.body.note||"Damaged / unusable stock written off"});res.json(roll);
}));
app.get("/api/transactions",asyncRoute(async(req,res)=>{const f={};if(req.query.type)f.type=req.query.type;res.json(await Transaction.find(f).populate("product","name sku").populate("vendor","name").sort({occurredAt:-1}).limit(1000).lean());}));
app.get("/api/dashboard",asyncRoute(async(req,res)=>{
 const [productCount,rollStats,products,recent,byCategory]=await Promise.all([
 Product.countDocuments({active:true}),
 Roll.aggregate([{$match:{status:"available"}},{$group:{_id:null,rolls:{$sum:1},metres:{$sum:"$remainingLength"}}}]),
 Product.find({active:true}).lean(),Transaction.find().populate("product","name sku").sort({occurredAt:-1}).limit(8).lean(),
 Product.aggregate([{$match:{active:true}},{$group:{_id:"$category",count:{$sum:1}}},{$sort:{count:-1}}])
 ]);
 const stock=await Roll.aggregate([{$match:{status:"available"}},{$group:{_id:"$product",metres:{$sum:"$remainingLength"}}}]),map=new Map(stock.map(x=>[String(x._id),x.metres]));
 const lowStock=products.filter(p=>(map.get(String(p._id))||0)<p.minimumStockMetres).map(p=>({...p,availableMetres:round3(map.get(String(p._id))||0)}));
 const value=await Roll.aggregate([{$match:{status:"available"}},{$lookup:{from:"products",localField:"product",foreignField:"_id",as:"p"}},{$unwind:"$p"},{$group:{_id:null,value:{$sum:{$multiply:["$remainingLength",{$divide:["$p.purchasePrice",{$max:["$p.standardRollLength",.001]}]}]}}}}]);
 res.json({products:productCount,rolls:rollStats[0]?.rolls||0,metres:round3(rollStats[0]?.metres||0),inventoryValue:round3(value[0]?.value||0),lowStock,recent,byCategory});
}));
app.get("/api/export/inventory.csv",asyncRoute(async(req,res)=>{
 const list=await Roll.find().populate("product","name sku category").populate("vendor","name").sort({rollId:1}).lean();
 const rows=[["Roll ID","Product","SKU","Category","Vendor","Original metres","Remaining metres","Written-off metres","Status","Received at"],...list.map(r=>[r.rollId,r.product?.name,r.product?.sku,r.product?.category,r.vendor?.name,r.originalLength,r.remainingLength,r.writtenOffLength,r.status,r.receivedAt?.toISOString()])];
 res.type("text/csv").attachment("motobond-inventory.csv").send(rows.map(row=>row.map(csv).join(",")).join("\r\n"));
}));
app.get("/api/export/transactions.csv",asyncRoute(async(req,res)=>{
 const list=await Transaction.find().populate("product","name sku").sort({occurredAt:-1}).lean();
 const rows=[["Date","Type","Product","SKU","Roll ID","Length metres","Before metres","After metres","Note"],...list.map(t=>[t.occurredAt?.toISOString(),t.type,t.product?.name,t.product?.sku,t.rollId,t.lengthMetres,t.beforeLength,t.afterLength,t.note])];
 res.type("text/csv").attachment("motobond-transactions.csv").send(rows.map(row=>row.map(csv).join(",")).join("\r\n"));
}));
app.post("/api/enquiries",asyncRoute(async(req,res)=>{const {name,email,company,message}=req.body;if(!name?.trim()||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email||"")||!message?.trim())return res.status(400).json({message:"Enter name, valid email and enquiry message."});res.status(201).json(await Enquiry.create({name:name.trim(),email:email.trim(),company,message:message.trim()}));}));
app.use((err,req,res,next)=>{if(err?.code===11000)return res.status(409).json({message:"That SKU or reference already exists."});if(err?.name==="ValidationError")return res.status(400).json({message:err.message});console.error(err);res.status(500).json({message:"Unexpected server error. Check the API terminal."});});
const port=process.env.PORT||5000;
mongoose.connect(process.env.MONGODB_URI||"mongodb://127.0.0.1:27017/motobond_inventory").then(()=>app.listen(port,()=>console.log(`Motobond API listening on http://localhost:${port}`))).catch(e=>{console.error("MongoDB connection failed:",e.message);process.exit(1);});
