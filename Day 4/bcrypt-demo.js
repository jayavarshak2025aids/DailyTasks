import bcrypt from "bcrypt";
const password ="hello123";
async function passwordDemo() {
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("Original Password:", password);
    console.log("Hashed Password:", hashedPassword);

    const isMatch = await bcrypt.compare(password, hashedPassword);
    console.log("Password Match:", isMatch);
    const isMatchWrong = await bcrypt.compare("wrongpassword", hashedPassword);
    console.log("Password Match with Wrong Password:", isMatchWrong);
}
passwordDemo();