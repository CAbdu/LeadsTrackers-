import {
    getDatabase,
    push,
    ref
} from "https://www.gstatic.com/firebasejs/12.3.3/firebase-database.js"
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.8.1/firebase-app.js"

const firebaseConfig = {
    databaseURL: process.env.DATABASE_URL
}

const app = initializeApp(firebaseConfig)
const database = getDatabase(app)
const referenceInDB = ref(database, "leads")

const inputEl = document.getElementById("input-el")
const inputBtn = document.getElementById("input-btn")
const deleteBtn = document.getElementById("delete-btn")


deleteBtn.addEventListener("dblclick", function() {
    
})

inputBtn.addEventListener("click", function() {
    push(referenceInDB, inputEl.value)
    inputEl.value = ""
})