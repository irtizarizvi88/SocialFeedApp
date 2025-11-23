const user = JSON.parse(localStorage.getItem("loggedInUser"));
const usernameSpan = document.getElementById("username");

if (!user) {
    window.location.href = "index.html";
} else {
    usernameSpan.textContent = user.name;
}

function logout() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "index.html";
}

let posts = JSON.parse(localStorage.getItem("posts")) || [];
let editPostId = null;

// CREATE POST
function createPost() {
    const text = document.getElementById("postText").value.trim();
    const image = document.getElementById("postImage").value.trim();

    if (!text && !image) {
        alert("Please write something or add an image");
        return;
    }

    const post = {
        id: Date.now(),
        user: user.name,
        email: user.email,
        text,
        image,
        likes: 0,
        likedBy: [],
        timestamp: new Date().toISOString()
    };

    posts.unshift(post);
    localStorage.setItem("posts", JSON.stringify(posts));
    renderPosts();

    document.getElementById("postText").value = "";
    document.getElementById("postImage").value = "";
}

// RENDER POSTS
function renderPosts() {
    const container = document.getElementById("postsContainer");
    container.innerHTML = "";

    posts.forEach(post => {
        const canEdit = post.email === user.email;

        const postDiv = document.createElement("div");
        postDiv.classList.add("post");

        postDiv.innerHTML = `
            <p><strong>${post.user}</strong> 
            <span>${new Date(post.timestamp).toLocaleString()}</span></p>

            <p>${post.text}</p>
            ${post.image ? `<img src="${post.image}">` : ""}

            <div class="post-actions">
                <button onclick="likePost(${post.id})">❤️ ${post.likes}</button>

                ${canEdit ? `
                <button onclick="openEdit(${post.id})">✏️ Edit</button>
                <button onclick="deletePost(${post.id})">🗑️ Delete</button>
                ` : ""}
            </div>
        `;

        container.appendChild(postDiv);
    });
}

// DELETE POST
function deletePost(id) {
    posts = posts.filter(post => post.id !== id);
    localStorage.setItem("posts", JSON.stringify(posts));
    renderPosts();
}

// LIKE
function likePost(id) {
    posts = posts.map(post => {
        if (post.id === id) {
            if (!post.likedBy.includes(user.email)) {
                post.likedBy.push(user.email);
            } else {
                post.likedBy = post.likedBy.filter(u => u !== user.email);
            }
            post.likes = post.likedBy.length;
        }
        return post;
    });

    localStorage.setItem("posts", JSON.stringify(posts));
    renderPosts();
}

// OPEN EDIT MODAL
function openEdit(id) {
    editPostId = id;
    const post = posts.find(p => p.id === id);

    document.getElementById("editText").value = post.text;
    document.getElementById("editImage").value = post.image;

    document.getElementById("editModal").style.display = "flex";
}

// SAVE EDIT
function saveEdit() {
    posts = posts.map(post => {
        if (post.id === editPostId) {
            post.text = document.getElementById("editText").value.trim();
            post.image = document.getElementById("editImage").value.trim();
        }
        return post;
    });

    localStorage.setItem("posts", JSON.stringify(posts));
    closeEdit();
    renderPosts();
}

// CLOSE EDIT
function closeEdit() {
    document.getElementById("editModal").style.display = "none";
}

// SEARCH
function searchPosts() {
    const q = document.getElementById("searchBar").value.toLowerCase();

    const filtered = posts.filter(post =>
        post.text.toLowerCase().includes(q) ||
        post.user.toLowerCase().includes(q)
    );

    renderFilteredPosts(filtered);
}

// RENDER FILTERED POSTS
function renderFilteredPosts(list) {
    const container = document.getElementById("postsContainer");
    container.innerHTML = "";

    list.forEach(post => {
        const canEdit = post.email === user.email;

        const postDiv = document.createElement("div");
        postDiv.classList.add("post");

        postDiv.innerHTML = `
            <p><strong>${post.user}</strong> 
            <span>${new Date(post.timestamp).toLocaleString()}</span></p>

            <p>${post.text}</p>
            ${post.image ? `<img src="${post.image}">` : ""}

            <div class="post-actions">
                <button onclick="likePost(${post.id})">❤️ ${post.likes}</button>

                ${canEdit ? `
                <button onclick="openEdit(${post.id})">✏️ Edit</button>
                <button onclick="deletePost(${post.id})">🗑️ Delete</button>
                ` : ""}
            </div>
        `;

        container.appendChild(postDiv);
    });
}

renderPosts();
