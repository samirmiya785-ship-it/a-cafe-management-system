import userModel from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import crypto from "crypto";
if(role==admin){
     async function registerAdmin(req,res){
        const {email,password} = req.body;
        const existingAdmin = await userModel.findOne({email, role: "admin"});
    if(existingAdmin){
        return res.status(400).json({message:"Admin already exists, Registration is closed"});  
    }
    else{
        const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");
        const admin = await userModel.create({
        email,
        password: hashedPassword,
        role: "admin"
        });
        return res.status(201).json({
        message: "Admin registered successfully",
        admin: {
        email: admin.email,
        password: admin.password,
        verified: admin.verified,
        role: admin.role},
        });
        }
    };
}