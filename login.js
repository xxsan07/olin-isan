const form = document.getElementById("loginForm");

const loading = document.querySelector(".loading-screen");

form.addEventListener("submit", async function(e){

    e.preventDefault();

    const email =
    document.getElementById("email").value;

    const password =
    document.getElementById("password").value;

    const {

        error

    } = await supabaseClient.auth.signInWithPassword({

        email,
        password

    });

    if(error){

        alert(error.message);

        return;

    }

    loading.classList.add("active");

    setTimeout(()=>{

        document.body.classList.add("fade-out");

    },2500);

    setTimeout(()=>{

        window.location.href="isan&olin.html";

    },3500);

});

const guestBtn = document.getElementById("guestBtn");

guestBtn.addEventListener("click", async () => {

    await supabaseClient.auth.signOut();

    window.location.href = "isan&olin.html";

});