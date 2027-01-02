/* Sessione Firebase condivisa tra sito e Dev Tab sullo stesso origin. */
window.C14RoleAuth = (() => {
  const config = {apiKey:"AIzaSyBBngfapMCA_EmALypTHUkSiPo0xVAUXwc",authDomain:"confusion14.firebaseapp.com",projectId:"confusion14",storageBucket:"confusion14.firebasestorage.app",messagingSenderId:"191525232787",appId:"1:191525232787:web:d19db62fa363acfea3ad66"};
  async function emailFor(uid) {
    const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(uid));
    const hex=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
    return "c14-"+hex.slice(0,48)+"@confusion14.invalid";
  }
  async function connect(){
    const base="https://www.gstatic.com/firebasejs/11.0.0/";
    const [appApi,authApi]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js")]);
    const app=appApi.getApps().find(a=>a.name==="c14-rob-knowledge")||appApi.initializeApp(config,"c14-rob-knowledge");
    const auth=authApi.getAuth(app); await auth.authStateReady(); return {auth,authApi};
  }
  async function signIn(uid,code){
    const {auth,authApi}=await connect();
    const result=await authApi.signInWithEmailAndPassword(auth,await emailFor(uid),"C14:"+code);
    if(result.user.uid!==uid){await authApi.signOut(auth);throw Error("Account Firebase non associato.");}
  }
  async function clear(){const {auth,authApi}=await connect();if(auth.currentUser)await authApi.signOut(auth);}
  return {emailFor,connect,signIn,clear};
})();
