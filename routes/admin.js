import express from 'express';

const route = express.Router();

route.get("/",(req,res)=>{
    res.send("admin Home");
})

export default route;