import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: ['true', 'Email is required'],
        unique: ['true', 'Email already exists'],
    },
    Password: {
        type: String,
        required: ['true', 'Password is required'],
    },
    verified: {
        type: Boolean,
            default: false
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "admin",
    },
});
const userModel = mongoose.model("User", userSchema);
export default userModel;