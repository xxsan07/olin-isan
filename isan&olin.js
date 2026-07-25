// ================================
// OUR MEMORIES
// Isan ❤️ Olin
// ================================

// Cek apakah client Supabase berhasil dibuat
console.log("window.supabase =", window.supabase);
console.log("supabaseClient =", supabaseClient);

const uploadBtn = document.getElementById("uploadBtn");
const fileInput = document.getElementById("fileInput");
const captionInput = document.getElementById("caption");
const gallery = document.getElementById("gallery");

let isAdmin = false;
let isEditor = false;

// ================================
// UPLOAD
// ================================

uploadBtn.addEventListener("click", uploadMemory);

async function uploadMemory() {

    const file = fileInput.files[0];
    const caption = captionInput.value.trim();

    if (!file) {
        alert("Pilih foto atau video terlebih dahulu.");
        return;
    }

    uploadBtn.disabled = true;
    uploadBtn.innerHTML = "Uploading...";

    try {

        const fileName = `${Date.now()}_${file.name}`;

        // Upload ke Storage
const { data: uploadData, error: uploadError } = await supabaseClient.storage
    .from("memories")
    .upload(fileName, file);

console.log("UPLOAD DATA:", uploadData);
console.log("UPLOAD ERROR:", uploadError);

if (uploadError) {
    console.error(uploadError);
    alert(uploadError.message);
    return;
}

        // Ambil Public URL
        const { data } = supabaseClient.storage
            .from("memories")
            .getPublicUrl(fileName);

        const fileUrl = data.publicUrl;

        // Tentukan tipe file
        const fileType = file.type.startsWith("video")
            ? "video"
            : "image";

            const {
    data: { user }
} = await supabaseClient.auth.getUser();

console.log("USER LOGIN:", user);

        // Simpan ke Database
        const { data: insertData, error: dbError } = await supabaseClient
    .from("memories")
    .insert([
        {
            file_url: fileUrl,
            file_type: fileType,
            caption: caption,
            likes: 0
        }
    ])
    .select();

console.log(insertData);

if (dbError) {
    console.error("DB ERROR:", dbError);
    alert(dbError.message);
    return;
}

        alert("❤️ Upload berhasil!");

        fileInput.value = "";
        captionInput.value = "";

        loadGallery();

    } catch (err) {

        console.error(err);
        alert(err.message);

    }

    uploadBtn.disabled = false;
    uploadBtn.innerHTML = "Upload ❤️";
}

// ================================
// LOAD GALLERY
// ================================

async function loadGallery() {

    gallery.innerHTML = "<h2 style='text-align:center;'>Loading...</h2>";

    const { data, error } = await supabaseClient
        .from("memories")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {

        console.error(error);

        gallery.innerHTML = "<h2>Gagal memuat gallery</h2>";

        return;
    }

    isAdmin = currentRole === "admin";
isEditor = currentRole === "editor";

    gallery.innerHTML = "";

    data.forEach(item => {

        const card = document.createElement("div");

        card.className = "card";

        let media = "";

        if (item.file_type === "image") {

            media = `
                <img
                    src="${item.file_url}"
                    onclick="openImage('${item.file_url}')">
            `;

        } else {

            media = `
                <video controls>
                    <source src="${item.file_url}">
                </video>
            `;

        }

        let deleteButton = "";

if(isAdmin){

    deleteButton = `

    ${currentRole === "admin" ? `
<button
class="delete-btn"
onclick="deleteMemory('${item.id}','${item.file_url}')">

🗑️

</button>
` : ""}

    `;

}

card.innerHTML = `

${media}

<div class="card-body">

<div class="top-action">

<button
class="like-btn"
onclick="likeMemory('${item.id}', ${item.likes})">

❤️ ${item.likes}

</button>

${deleteButton}

</div>

<p>${item.caption || ""}</p>
<div class="date">
${new Date(item.created_at).toLocaleString()}
</div>

<div class="comments" id="comments-${item.id}">
Loading comments...
</div>

<div class="comment-box">

<input
type="text"
id="comment-${item.id}"
placeholder="Tulis komentar...">

<button
class="comment-btn"
onclick="addComment(${item.id})">

Kirim

</button>

</div>

</div>

`;

gallery.appendChild(card);

loadComments(item.id);

    });

}

// ================================
// FULLSCREEN IMAGE
// ================================

function openImage(url) {

    const bg = document.createElement("div");

    bg.style.position = "fixed";
    bg.style.left = "0";
    bg.style.top = "0";
    bg.style.width = "100%";
    bg.style.height = "100%";
    bg.style.background = "rgba(0,0,0,.9)";
    bg.style.display = "flex";
    bg.style.justifyContent = "center";
    bg.style.alignItems = "center";
    bg.style.cursor = "pointer";
    bg.style.zIndex = "9999";

    bg.innerHTML = `
        <img
            src="${url}"
            style="
                max-width:90%;
                max-height:90%;
                border-radius:20px;
                box-shadow:0 0 30px white;
            ">
    `;

    bg.onclick = function () {
        bg.remove();
    };

    document.body.appendChild(bg);

}

async function deleteMemory(id, fileUrl){

    const yakin = confirm("Yakin ingin menghapus kenangan ini?");

    if(!yakin) return;

    try{

        // mengambil nama file dari URL
        const fileName = fileUrl.split("/").pop();

        // hapus file di storage
        const {error:storageError}=await supabaseClient.storage

        .from("memories")

        .remove([fileName]);

        if(storageError) throw storageError;

        // hapus data database
        const {error:dbError}=await supabaseClient

        .from("memories")

        .delete()

        .eq("id",id);

        if(dbError) throw dbError;

        alert("❤️ Kenangan berhasil dihapus");

        loadGallery();

    }

    catch(err){

        console.error(err);

        alert(err.message);

    }

}

async function likeMemory(id,currentLikes){

    const {error}=await supabaseClient

    .from("memories")

    .update({

        likes:currentLikes+1

    })

    .eq("id",id);

    if(error){

        alert(error.message);

        return;

    }

    loadGallery();

}

// ================================
// LOAD COMMENTS
// ================================

async function loadComments(memoryId){

    const commentBox = document.getElementById(`comments-${memoryId}`);

    const { data, error } = await supabaseClient

    .from("comments")

    .select("*")

    .eq("memory_id", memoryId)

    .order("created_at",{ascending:true});

    if(error){

        console.error(error);

        commentBox.innerHTML="Gagal memuat komentar.";

        return;

    }

    if(data.length===0){

        commentBox.innerHTML="<p>Belum ada komentar ❤️</p>";

        return;

    }

    commentBox.innerHTML="";

    data.forEach(item=>{

        commentBox.innerHTML += `

        <div class="comment-item">

            <b>${item.username}</b>

            <p>${item.comment}</p>

            <small>

            ${new Date(item.created_at).toLocaleString()}

            </small>

        </div>

        `;

    });

}

// ================================
// ADD COMMENT
// ================================

async function addComment(memoryId){

    const input = document.getElementById(`comment-${memoryId}`);

    const text = input.value.trim();

    if(text===""){

        return;

    }

    const username = prompt("Masukkan nama kamu:");

    if(!username){

        return;

    }

    const { error } = await supabaseClient

    .from("comments")

    .insert([

        {

            memory_id: memoryId,

            username: username,

            comment: text

        }

    ]);

    if(error){

        console.error(error);

        alert(error.message);

        return;

    }

    input.value="";

    loadComments(memoryId);

}

(async () => {

    await getCurrentRole();

    await loadGallery();

})();
