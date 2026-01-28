// ---------------- LOGIN ----------------
function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            window.location.href = "/admin.html";
        } else {
            const m = document.getElementById("msg");
            m.innerText = data.msg || "Login failed";
            m.style.color = "red";
        }
    })
    .catch(() => {
        document.getElementById("msg").innerText = "Server not running!";
    });
}

// ---------------- ADD JOB (ADMIN) ----------------
function addJob() {
    const data = {
        company: document.getElementById("company").value.trim(),
        title: document.getElementById("title").value.trim(),
        location: document.getElementById("location").value.trim(),
        salary: document.getElementById("salary").value.trim(),
        desc: document.getElementById("desc").value.trim()
    };

    fetch("/add-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(d => {
        const m = document.getElementById("msg");
        m.innerText = d.msg;
        m.style.color = "green";
    });
}

// ---------------- LOAD JOBS (USER) ----------------
function loadJobs() {
    fetch("/jobs")
        .then(res => res.json())
        .then(jobs => {
            const d = document.getElementById("jobs");
            d.innerHTML = "";

            jobs.forEach(j => {
                d.innerHTML += `
                <div class="card">
                    <b>${j.title}</b> - ${j.company}<br>
                    ${j.location} | ${j.salary}<br>
                    ${j.desc}<br>
                    <a href="apply.html?jobId=${j.id}">Apply</a>
                </div>`;
            });
        });
}

// ---------------- APPLY WITH PDF ----------------
function applyJob() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const resume = document.getElementById("resume").files[0];
    const jobId = new URLSearchParams(window.location.search).get("jobId");

    const fd = new FormData();
    fd.append("name", name);
    fd.append("email", email);
    fd.append("jobId", jobId);
    fd.append("resume", resume);

    fetch("/apply", {
        method: "POST",
        body: fd
    })
    .then(res => res.json())
    .then(d => {
        const m = document.getElementById("msg");
        m.innerText = d.msg;
        m.style.color = "green";
    });
}
