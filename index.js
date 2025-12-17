const Lead = require("./models/lead.model")
const SalesAgent = require("./models/sale.model")
const Comment = require("./models/comment.model")
const express = require("express")
const cors = require("cors")
const {initialiseDatabase} = require("./db/db.connect")
const app = express()
app.use(express.json())

const corsOptions = {
    origin:"*",
    credentials:true
}

app.use(cors(corsOptions))
initialiseDatabase()

async function createLeads(leadData) {
    try {
        const data = new Lead(leadData)
        return await data.save()
    } catch (error) {
        throw error
    }
    
}

app.post("/leads", async (req,res) => {
    try {
        const data = await createLeads(req.body)
        if(data){
            res.status(201).json({message:"Success 201 created"})
        }
        else{
            res.status(400).json({error:"Invalid input or missing fields."})
        }
    } catch (error) {
        res.status(404).json({error:error})
    }
})

async function readLeads() {
    try {
        const data = await Lead.find().populate("salesAgent","name")
        return data
    } catch (error) {
        throw error        
    }
}

app.get("/leads", async (req,res) => {
    try {
        const data = await readLeads()
        if(data){
            res.send(data)
        }
        else{
            res.status(404).json({error:"Unable to fetch the data."})
        }
    } catch (error) {
        res.status(500).json({error:"Data not found."})
    }
})


async function updateLead(leadId,updatedId) {
    try {
        const data = await Lead.findByIdAndUpdate(leadId,updatedId)
        return data
    } catch (error) {
        throw error        
    }
}

app.post("/leads/:id",async (req,res) => {
    try {
        const data = await updateLead(req.params.id,req.body)
        if(data){
            res.status(200).json({message:data})
        }
        else{
            res.status(404).json({error:"Lead not found ."})
        }
    } catch (error) {
        res.status(500).json({error:"Unable to fetch the lead."})
    }
})

async function deleteLead(leadId) {
    try {
        const delData = await Lead.findByIdAndDelete(leadId)
        return delData
    } catch (error) {
        throw error
    }
}

app.delete("/leads/:id", async (req,res)=>{
    try {
        const data = await deleteLead(req.params.id)
        if(data){
            res.status(200).json({message:"Lead delete successfully"})
        }
        else{
            res.status(404).json({error:"Lead not found."})
        }
    } catch (error) {
        res.status(500).json({error:"Unable to fetch the lead."})
    }
})


async function createAgents(agentData) {
    try {
        const sendData = new SalesAgent(agentData)
        return await sendData.save()
    } catch (error) {
        throw error
    }
}

app.post("/agents",async (req,res) => {
    try {
        const data = createAgents(req.body)
        if(data){
            res.status(201).json({message:"Data send successfully."})
        }
        else{
            res.status(400).json({error:"Missing fields or invalid inputs."})
        }
    } catch (error) {
        res.status(404).json({error:"Confict:"+error})
    }
})

async function readAgents() {
    try {
        const data = await SalesAgent.find()
        return data
    } catch (error) {
        throw error
    }
}

app.get("/agents", async (req,res)=>{
    try {
        const data =  await readAgents()
        if(data){
            res.send(data)
        }
        else{
            res.status(404).json({error:"Unable to fetch the data"})
        }
    } catch (error) {
        res.status(500).json({error:"Data not found."})
    }
})

async function deleteAgent(agId) {
    try {
        const delData = await SalesAgent.findByIdAndDelete(agId)
        return delData
    } catch (error) {
        throw error
    }
}

app.delete("/agents/:id", async (req,res) => {
    try {
        const data = await deleteAgent(req.params.id)
        if(data){
             res.status(200).json({message:"Agent deleted successfully."})
        } 
        else{
            res.status(404).json({error:"Agent not deleted."})
        }
    } catch (error) {
        res.status(500).json({error:"Agent not found"})
    }
    
})


async function createComment(comment) {
    try {
        const sendData = new Comment(comment)
        return await sendData.save()
    } catch (error) {
        console.log(error)
    }
}

app.post("/leads/:id/comments", async (req,res) => {
    try {
        const data = await createComment(req.body)
        if(data){
            res.status(201).json({message:data})
        }
        else{
            res.status(400).json({error:"Lead not found."})
        }
    } catch (error) {
        res.status(500).json({error:"Error: "+error})
    }
})

async function readComments(leadId) {
    try {
        const data = await Comment.find({lead:leadId}).populate("author","name")
        return data
    } catch (error) {
        throw error        
    }
}

app.get("/leads/:id/comments", async (req,res) => {
  try {
    const data = await readComments(req.params.id)
    if(data){
        res.send(data)
    }
    else{
        res.status(404).json({error:"Lead not found."})
    }
  } catch (error) {
      res.status(500).json({error:error})
  }    
})

async function report() {
    try {
        const seventhDay= new Date()
        seventhDay.setDate(seventhDay.getDate()-7)
        const data = await Lead.find({
            status:"Closed",
            closedAt: {$gte:seventhDay}
        }).populate("salesAgent")
       return data
    } catch (error) {
        throw error
    }
}

app.get("/report/last-week", async (req,res) => {
    try {
        const data = await report()
        if(data){
            res.send(data)
        }
        else{
            res.status(404).json({error:"Data not found."})
        }
    } catch (error) {
        res.status(500).json({error:"Unable to fetch the data."})
    }
})

async function pipeline() {
    try {
        const data = await Lead.find({
            status: {$ne:"Closed"}
        })
        return {"totalLeadsInPipeline":data.length}
    } catch (error) {
        throw error
    }
}

app.get("/report/pipeline", async (req,res) => {
    try {
        const data = await pipeline()
        if(data){
            res.send(data)
        }
        else{
            res.status(404).json({error:"Data not found."})
        }
    } catch (error) {
        res.status(500).json({error:"Unable to fetch data."})
    }
})


Port = 3000 || process.env.Port

app.listen(Port,()=>{
    console.log("Port is running on :",Port)
})