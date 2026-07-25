// ================================
// AUTH & ROLE
// ================================

let currentUser = null;
let currentRole = "guest";

async function getCurrentRole(){

    const {

        data:{user}

    } = await supabaseClient.auth.getUser();

    if(!user){

    currentRole = "guest";

    console.log("Masuk sebagai Guest");

    return;

}

    currentUser = user;

const { data, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("email", user.email);

console.log("User email:", user.email);
console.log("Profiles ditemukan:", data);

    if (error) {

    console.error(error);

    currentRole = "guest";

    return;

}

if (data.length === 0) {

    currentRole = "guest";

    return;

}

currentRole = data[0].role;

console.log("Email login:", user.email);
console.log("Role database:", data[0].role);
console.log("Role sekarang:", currentRole);
}

window.addEventListener("load", async () => {

    await getCurrentRole();

    console.log("Current Role:", currentRole);

    const uploadSection = document.getElementById("uploadSection");

    console.log("Upload Section:", uploadSection);

    if(uploadSection){

        if(currentRole === "guest"){

            uploadSection.style.display = "none";

        }else{

            uploadSection.style.display = "block";

        }

    }

});