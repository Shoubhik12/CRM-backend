const mongoose = require("mongoose")
require("dotenv").config()

const MONGOURL = process.env.MONGODB

const initialiseDatabase = async ()=>{
      await mongoose.connect(MONGOURL).
      then(()=>console.log("Successfully connected to DB."))
      .catch((error)=>console.log(error))
}

module.exports = {initialiseDatabase}