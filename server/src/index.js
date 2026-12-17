import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { api } from './routes/api.js';
const app=express(); app.use(cors()); app.use(express.json()); app.use('/api',api);
const here=path.dirname(fileURLToPath(import.meta.url));
if(process.env.NODE_ENV==='production'){app.use(express.static(path.resolve(here,'../../client/dist')));app.get('*',(_req,res)=>res.sendFile(path.resolve(here,'../../client/dist/index.html')));}
const port=process.env.PORT||3000; app.listen(port,()=>console.log(`債見 API listening on ${port}`));
