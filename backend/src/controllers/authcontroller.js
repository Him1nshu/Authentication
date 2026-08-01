import user from "../models/usermodel.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import bcrypt from "bcryptjs";
import cookieParser from "cookieparser";
import sessionModel from "../models/sessionmodel.js";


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
        
        const refreshToken=jwt.sign({id:newUser._id},config.JWT_SECRET,{expiresIn:"7d"});
        const session = new sessionModel({
            userId: newUser._id,
            refreshToken: refreshToken,
            ip: req.ip,
            userAgent: req.get('User-Agent'),
        });
        const accessToken=jwt.sign({id:newUser._id},config.JWT_SECRET,{expiresIn:"15m"});
        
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

export async function login(req,res){
    const {email,password}=req.body;
    try {
        const existingUser=await user.findOne({email});
        if(!existingUser){
            return res.status(400).json({message:"Invalid credentials"});
        }
        const isPasswordValid=await bcrypt.compare(password,existingUser.password);
        if(!isPasswordValid){
            return res.status(400).json({message:"Invalid credentials"});
        }
        const refreshToken=jwt.sign({id:existingUser._id},config.JWT_SECRET,{expiresIn:"7d"});
        const session = new sessionModel({
            userId: existingUser._id,
            refreshToken: refreshToken,
            ip: req.ip,
            userAgent: req.get('User-Agent'),
        });
        const accessToken=jwt.sign({id:existingUser._id},config.JWT_SECRET,{expiresIn:"15m"});
        
        res.cookie("refreshToken",refreshToken,{
            httpOnly:true,
            secure:true,
            sameSite:"strict",
            maxAge:7*24*60*60*1000,
        });
         
        await session.save();
        res.status(200).json({message:"Login successful", token: accessToken});
    } catch (error) {
        console.error("Error logging in user:", error);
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

export async function refreshToken(req,res){
    const cookies=req.cookies;
    if(!cookies || !cookies.refreshToken){
        return res.status(401).json({message:"Unauthorized"});
    }
    const decoded=jwt.verify(cookies.refreshToken,config.JWT_SECRET);
    const acessToken=jwt.sign({id:decoded.id},config.JWT_SECRET,{expiresIn:"15m"});
    const newrefreshToken=jwt.sign({id:decoded.id},config.JWT_SECRET,{expiresIn:"7d"});
    res.cookie("refreshToken",newrefreshToken,{
        httpOnly:true,
        secure:true,
        sameSite:"strict",
        maxAge:7*24*60*60*1000,
    });
    res.status(200).json({token:acessToken});


}

export async function logout(req,res){
    const cookies=req.cookies;
    if(!cookies || !cookies.refreshToken){
        return res.status(401).json({message:"Unauthorized"});
    }
    const decoded=jwt.verify(cookies.refreshToken,config.JWT_SECRET);
    await sessionModel.findOneAndUpdate({userId:decoded.id,refreshToken:cookies.refreshToken},{revoked:true});
    res.clearCookie("refreshToken");
    res.status(200).json({message:"Logged out successfully"});
}

export async function logoutAll(req,res){
    const authHeader=req.headers.authorization;
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({message:"Unauthorized"});
    }

    const token=authHeader.split(" ")[1];

    try {
        const decoded=jwt.verify(token,config.JWT_SECRET);
        await sessionModel.updateMany({userId:decoded.id},{revoked:true});
        res.clearCookie("refreshToken");
        res.status(200).json({message:"Logged out from all devices successfully"});
    }
    catch (error) {
        console.error("Error logging out from all devices:", error);
        res.status(500).json({message:"Server error"});
    }       

}