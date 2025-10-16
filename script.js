// --- Data Structure Implementations ---

// 1. Stack for Draft/Revision History
class Stack {
    constructor() {
        this.items = [];
    }
    push(element) {
        this.items.push(element);
    }
    pop() {
        return this.items.length > 0 ? this.items.pop() : null;
    }
}

// 2. Queue for Pending Comments (FIFO)
class Queue {
    constructor() {
        this.items = [];
    }
    enqueue(element) {
        this.items.push(element);
    }
    dequeue() {
        return this.items.length > 0 ? this.items.shift() : null;
    }
}

// 3. Node and Linked List for Post Storage
class PostNode {
    constructor(data) {
        this.data = data; // The Post object
        this.next = null;
    }
}

class LinkedList {
    constructor() {
        this.head = null;
    }
    // Insert new post at the beginning (for chronological feed)
    insertFirst(data) {
        const newNode = new PostNode(data);
        newNode.next = this.head;
        this.head = newNode;
    }
    // Simple iteration to get all posts
    toArray() {
        const arr = [];
        let current = this.head;
        while (current) {
            arr.push(current.data);
            current = current.next;
        }
        return arr;
    }
}


// --- Main Application Variables ---
const postList = new LinkedList();
const draftStack = new Stack();
const commentQueue = new Queue();


// ----------------------------------------------------
// LINKED LIST FUNCTIONALITY: RENDERING & SEARCHING
// ----------------------------------------------------

// Renders the list of posts to the feed
function renderPosts(filteredPosts = null) {
    const postFeed = document.getElementById('post-feed');
    postFeed.innerHTML = '';
    
    // Determine which list to render: the filtered list or the full list
    const postsToRender = filteredPosts || postList.toArray();
    
    if (postsToRender.length === 0) {
        postFeed.innerHTML = '<p>No posts found.</p>';
        return;
    }

    postsToRender.forEach(post => {
        const postElement = document.createElement('div');
        postElement.classList.add('post-item');

        // Create comments list HTML
        const commentsHtml = post.comments.map(comment => 
            `<li><strong>${comment.user}:</strong> ${comment.text}</li>`
        ).join('');

        postElement.innerHTML = `
            <h3>${post.title}</h3>
            <p class="post-meta">Category: ${post.category} | Published: ${post.date}</p>
            <p class="post-content">${post.content}</p>
            <h4>Comments (${post.comments.length})</h4>
            <ul class="comments-list">${commentsHtml}</ul>
            <div class="add-comment">
                <input type="text" placeholder="Your Name" id="comment-user-${post.id}" style="width: 100px;">
                <input type="text" placeholder="Add a comment..." id="comment-text-${post.id}" style="width: 60%; margin-right: 10px;">
                <button onclick="addCommentToQueue('${post.id}')" style="width: 30%;">Submit Comment</button>
            </div>
        `;
        postFeed.appendChild(postElement);
    });
}

// Algorithm: Simple Linear Search/Filter
function filterPosts() {
    const filterText = document.getElementById('filter-category').value.toLowerCase().trim();
    if (!filterText) {
        renderPosts();
        return;
    }

    const allPosts = postList.toArray();
    
    // Linear search through the list to find matching categories
    const filtered = allPosts.filter(post => 
        post.category.toLowerCase().includes(filterText)
    );

    renderPosts(filtered);
}

// ----------------------------------------------------
// STACK FUNCTIONALITY: DRAFT MANAGEMENT
// ----------------------------------------------------

// Saves the current editor content to the draft stack
function saveDraft() {
    const title = document.getElementById('post-title').value;
    const content = document.getElementById('post-content').value;
    const category = document.getElementById('post-category').value;
    
    const draft = { title, content, category, timestamp: new Date().toLocaleTimeString() };
    draftStack.push(draft);
    
    alert(`Draft saved! (${draft.timestamp})`);
}

// Reverts the editor to the last saved draft
function revertDraft() {
    const lastDraft = draftStack.pop();
    
    if (lastDraft) {
        document.getElementById('post-title').value = lastDraft.title;
        document.getElementById('post-content').value = lastDraft.content;
        document.getElementById('post-category').value = lastDraft.category;
        alert(`Reverted to draft from ${lastDraft.timestamp}.`);
    } else {
        alert('No drafts in history to revert to.');
    }
}

// ----------------------------------------------------
// CORE PUBLISH FUNCTION
// ----------------------------------------------------
function publishPost() {
    const title = document.getElementById('post-title').value.trim();
    const content = document.getElementById('post-content').value.trim();
    const category = document.getElementById('post-category').value.trim();

    if (!title || !content) {
        alert('Title and content cannot be empty!');
        return;
    }

    const newPost = {
        id: 'post-' + Date.now(),
        title,
        content,
        category: category || 'Uncategorized',
        date: new Date().toLocaleDateString(),
        comments: []
    };

    // Add the new post to the Linked List
    postList.insertFirst(newPost);

    // Clear the editor and draft stack
    document.getElementById('post-title').value = '';
    document.getElementById('post-content').value = '';
    document.getElementById('post-category').value = '';
    // Optional: draftStack = new Stack(); // Clear draft history after publishing

    renderPosts();
    alert('Post published successfully!');
}

// ----------------------------------------------------
// QUEUE FUNCTIONALITY: COMMENT APPROVAL
// ----------------------------------------------------

// Enqueues a new comment for approval
function addCommentToQueue(postId) {
    const user = document.getElementById(`comment-user-${postId}`).value.trim() || 'Anonymous';
    const text = document.getElementById(`comment-text-${postId}`).value.trim();

    if (!text) {
        alert('Comment cannot be empty!');
        return;
    }

    const commentData = { postId, user, text };
    commentQueue.enqueue(commentData);
    
    document.getElementById(`comment-text-${postId}`).value = '';
    document.getElementById(`comment-user-${postId}`).value = '';

    renderCommentQueue();
    alert('Comment submitted for approval!');
}

// Dequeues and approves the next comment
function approveNextComment() {
    const commentToApprove = commentQueue.dequeue();

    if (!commentToApprove) {
        alert('No comments pending approval.');
        return;
    }

    // Find the correct post in the Linked List (Linear Search for the post ID)
    let current = postList.head;
    let targetPost = null;
    while (current) {
        if (current.data.id === commentToApprove.postId) {
            targetPost = current.data;
            break;
        }
        current = current.next;
    }

    if (targetPost) {
        // Add the comment to the post's comments array
        targetPost.comments.push({ 
            user: commentToApprove.user, 
            text: commentToApprove.text 
        });
        alert(`Comment by ${commentToApprove.user} approved and added to post.`);
    } else {
        alert('Error: Post not found for comment.');
    }

    renderPosts();
    renderCommentQueue();
}

// Renders the Queue contents to the UI
function renderCommentQueue() {
    const listElement = document.getElementById('pending-comments-list');
    listElement.innerHTML = '';
    
    commentQueue.items.forEach(comment => {
        const listItem = document.createElement('li');
        listItem.textContent = `${comment.user}: "${comment.text.substring(0, 30)}..." (Post: ${comment.postId})`;
        listElement.appendChild(listItem);
    });
}


// --- Initial Setup (Example Post) ---
postList.insertFirst({
    id: 'post-init',
    title: 'Welcome to the CMS Demo',
    content: 'This is an example post demonstrating the Linked List structure. New posts are added to the head (top) of the list. Try filtering by the category "Tech" or "Demo"!',
    category: 'Demo',
    date: '2025-10-16',
    comments: [{ user: 'Admin', text: 'Hello World!' }]
});

// Initial render
renderPosts();