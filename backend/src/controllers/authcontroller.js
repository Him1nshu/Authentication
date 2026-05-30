import user from "../models/usermodel.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import bcrypt from "bcryptjs";
import cookieParser from "cookieparser";

export async function register(req,res){
    const {username,email,password}=req.body;
    try {   
        const existingUser=await user.findOne({$or: [{email}, {username}]});
        if(existingUser){
            return res.status(400).json({message:"User already exists"});

        }
        const newUser=new user({username,email,password});
        const hashedPassword=await bcrypt.hash(password,10);
        newUser.password=hashedPassword;
        const accessToken=jwt.sign({id:newUser._id},config.JWT_SECRET,{expiresIn:"15m"});
        const refreshToken=jwt.sign({id:newUser._id},config.JWT_SECRET,{expiresIn:"7d"});
        res.cookie("refreshToken",refreshToken,{
            httpOnly:true,
            secure:true,
            sameSite:"strict",
            maxAge:7*24*60*60*1000,
        });
         
        await newUser.save();
        res.status(201).json({message:"User registered successfully", token: accessToken});
    } catch (error) {
        console.error("Error registering user:", error);
        res.status(500).json({message:"Server error"});
    }       
}
export async function findMe(req,res){
    const authHeader=req.headers.authorization;
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({message:"Unauthorized"});
    }
    const token=authHeader.split(" ")[1];
    try {
        const decoded=jwt.verify(token,config.JWT_SECRET);
        const currentUser=await user.findById(decoded.id).select("-password");
        if(!currentUser){
            return res.status(404).json({message:"User not found"});
        }
        res.status(200).json({user:currentUser});
    } catch (error) {
        console.error("Error finding user:", error);
        res.status(401).json({message:"Invalid token"});
    }
}