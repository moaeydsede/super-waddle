import { auth, db } from "./firebase.js";
import { $ } from "./utils.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const msg = $("msg");

function setMsg(text, isErr=false){
  msg.classList.toggle("err", !!isErr);
  msg.textContent = text || "";
}

function go(role){
  if(role==="admin") location.href="admin.html";
  else if(role==="sales") location.href="sales.html";
  else if(role==="warehouse") location.href="warehouse.html";
  else setMsg("Role غير معروف: " + role, true);
}

function prettyAuthError(e){
  const code = e?.code || "";
  if(code === "auth/unauthorized-domain"){
    return "تم منع تسجيل الدخول لأن الدومين غير مسموح في Firebase Auth.
"
      + "الحل: Firebase Console → Authentication → Settings → Authorized domains
"
      + "أضف: moayeydsede.github.io (أو الدومين الذي تفتح منه الموقع).";
  }
  if(code === "auth/invalid-credential" || code === "auth/wrong-password"){
    return "الإيميل أو كلمة المرور غير صحيحة.";
  }
  if(code === "auth/user-not-found"){
    return "هذا الإيميل غير موجود داخل Firebase Authentication.";
  }
  if(code === "auth/too-many-requests"){
    return "محاولات كثيرة. انتظر قليلاً ثم جرّب مرة ثانية.";
  }
  return e?.message || String(e);
}

async function fetchRole(uid){
  const snap = await getDoc(doc(db, "users", uid));
  if(!snap.exists()) return { ok:false, reason:"missing" };
  const data = snap.data() || {};
  const role = data.role || null;
  const active = data.isActive !== false;
  if(!role || !active) return { ok:false, reason:"inactive" };
  return { ok:true, role, data };
}

$("btnLogin").onclick = async () => {
  setMsg("");
  const email = $("email").value.trim();
  const pass  = $("password").value;

  if(!email || !pass){
    setMsg("اكتب الإيميل وكلمة المرور.", true);
    return;
  }

  try{
    const cred = await signInWithEmailAndPassword(auth, email, pass);
    const uid = cred.user.uid;

    const r = await fetchRole(uid);
    if(!r.ok){
      if(r.reason==="missing"){
        setMsg(
          "تم تسجيل الدخول ✅ لكن لا يوجد ملف صلاحيات لهذا المستخدم داخل Firestore.
"
          + "UID: " + uid + "

"
          + "الحل (مرة واحدة فقط): افتح Firestore → Collection: users → Document ID = UID
"
          + "وأضف الحقول:
"
          + "role: admin  (أو sales / warehouse)
"
          + "isActive: true
"
          + "ثم حدّث الصفحة.",
          true
        );
      } else {
        setMsg("المستخدم غير مفعّل أو بدون role داخل users/{uid}.", true);
      }
      return;
    }

    go(r.role);

  }catch(e){
    setMsg(prettyAuthError(e), true);
  }
};

$("btnLogout").onclick = () => signOut(auth);

onAuthStateChanged(auth, async (u) => {
  if(!u){
    const b = $("btnLogout");
    if(b) b.style.display = "none";
    return;
  }
  const b = $("btnLogout");
  if(b) b.style.display = "inline-block";

  try{
    const r = await fetchRole(u.uid);
    if(r.ok) go(r.role);
  }catch(_e){}
});
