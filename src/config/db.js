import mongoose from "mongoose";
import config from "./config.js";
import DNS from "dns";
DNS.setServers(["8.8.8.8"], ["8.8.4.4"]);
async function connectToDB(){
    await mongoose.connect(config.MONGO_URI)
    console.log("Connected to database");
}
export default connectToDB;