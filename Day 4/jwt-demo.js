import jwt from "jsonwebtoken";
import {configDotenv } from "dotenv";
configDotenv();

const user = {
  id: 1,
  username: "varsha",
  email:"varsha@gmail.com"
}

async function jwtDemo() {
    const token = jwt.sign(
        {
            id: user.id,
            email: user.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1h'
        },
    )
    console.log(token);
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Verified Token Data:");
    console.log(decoded);

    console.log("User ID from Token:", decoded.id);
    console.log("User Email from Token:", decoded.email);

    try{
        const invalidtoken = token = "123";
        jwt.verify(invalidtoken, process.env.JWT_SECRET);
    } catch (error) {
        console.error("Invalid token");
    }
}
jwtDemo();