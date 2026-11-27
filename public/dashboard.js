import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js";
import { firebaseConfig } from "./firebase-config.js";
const $ = id => document.getElementById(id);
try {
 if (firebaseConfig.apiKey === "ISI_API_KEY") throw new Error("Firebase belum dikonfigurasi.");
 const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getFirestore(app), fn=getFunctions(app);
 onAuthStateChanged(auth, async user=>{
   if(!user){$("welcome").textContent="Kamu belum login."; $("lockedMessage").hidden=false; return;}
   $("welcome").textContent=`Login sebagai ${user.email || user.displayName}.`;
   const access=await getDoc(doc(db,"access",user.uid));
   if(!access.exists() || access.data().redeemed!==true){$("lockedMessage").hidden=false;return;}
   $("lockedMessage").hidden=true;
   const token=await user.getIdTokenResult(true);
   if(token.claims.admin===true) $("adminPanel").hidden=false;
   else $("lockedMessage").textContent="Akses member aktif. Upload hanya tersedia untuk admin.";
   $("lockedMessage").hidden=token.claims.admin===true;
 });
 $("uploadForm").addEventListener("submit",async e=>{
   e.preventDefault(); $("uploadBtn").disabled=true; $("dashStatus").textContent="Mengupload...";
   try{
     await httpsCallable(fn,"createLink")({title:$("title").value.trim(),category:$("category").value,url:$("url").value.trim(),description:$("description").value.trim()});
     $("uploadForm").reset(); $("dashStatus").textContent="Link berhasil dipublikasikan!";
   }catch(err){$("dashStatus").textContent=err.message || "Upload gagal.";}
   finally{$("uploadBtn").disabled=false;}
 });
} catch(e){$("welcome").textContent=e.message;}
