import mongoose from "mongoose";


const sessionSchema = new mongoose.SchemaTypeOptions({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "admins",
        required: [true,"User is required"]
    },
    refreshTokenHash: {
        type: String,
        required: [true, " Refresh token is required"]
    },
    ip: {
        type: String,
        required: [true, "Ip Address is required"]
    },
    userAgents: {
        type: String,
        required: [true, "User agent is required"]
    },
    revoked: {
        type: Boolean,
        default: false
    }
},{
    timestamps: true
})
const sessionModel = mongoose.model("session", sessionSchema)
export default sessionModelsrc/controllers/auth.controllers.js