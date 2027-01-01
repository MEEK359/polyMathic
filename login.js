/* PolyMath OTP login gate. API runs separately on Vercel; see README. */
(() => {
  const API_BASE = window.POLYMATH_API_BASE || "https://YOUR-VERCEL-PROJECT.vercel.app";
  const app = document.querySelector(".app-shell");
  if (!app) return;
  app.style.display = "none";
  const style = document.createElement("style");
  style.textContent = `
  .login-screen{min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 15% 10%,#dff5f1,transparent 36%),#f4f7fb;font-family:'DM Sans',Arial,sans-serif;color:#19243a}
  .login-card{width:min(430px,100%);background:#fff;border:1px solid #e5ebf2;border-radius:20px;padding:34px;box-shadow:0 18px 60px #182b4b12}
  .login-brand{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:800;color:#101b35;margin-bottom:28px}
  .login-mark{width:44px;height:44px;border-radius:14px;background:#21b6a8;display:grid;place-items:center;color:#092b36}
  .login-card h1{font-size:24px;margin:0 0 8px}.login-muted{color:#7d899b;font-size:13px;line-height:1.6;margin:0 0 24px}
  .login-label{display:block;font-size:12px;font-weight:700;margin:16px 0 7px}.login-input{width:100%;padding:13px;border:1px solid #dfe6ee;border-radius:9px;font:14px Arial;outline-color:#21b6a8}
  .login-button{width:100%;padding:13px;border:0;border-radius:9px;background:#172746;color:white;font-weight:700;margin-top:18px;cursor:pointer}
  .login-button:disabled{opacity:.55;cursor:wait}.login-note{font-size:11px;color:#8a95a6;line-height:1.5;margin-top:17px}.login-error{font-size:12px;color:#b33a3a;margin-top:12px;min-height:16px}
  .login-tabs{display:flex;gap:8px;margin-bottom:16px}.login-tab{flex:1;padding:9px;border:1px solid #e2e8ef;background:#fff;border-radius:8px;cursor:pointer}.login-tab.active{background:#eaf8f6;border-color:#21b6a8;color:#127e75}
  `;
  document.head.appendChild(style);
  const screen=document.createElement("section");
  screen.className="login-screen";
  screen.innerHTML=`<div class="login-card"><div class="login-brand"><span class="login-mark">P</span>PolyMath</div>
  <h1 id="loginHeading">Welcome back</h1><p class="login-muted" id="loginSub">Sign in securely to your learning portal using a one-time verification code.</p>
  <div class="login-tabs"><button class="login-tab active" data-method="email">Email OTP</button><button class="login-tab" data-method="sms">SMS OTP</button></div>
  <label class="login-label" id="identityLabel" for="loginIdentity">Email address</label><input class="login-input" id="loginIdentity" type="email" autocomplete="email" placeholder="you@example.com">
  <div id="otpArea" hidden><label class="login-label" for="loginOtp">6-digit verification code</label><input class="login-input" id="loginOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Enter the code sent to you"></div>
  <button class="login-button" id="loginAction">Send verification code</button><div class="login-error" id="loginError" role="alert"></div>
  <p class="login-note">Your code expires after 5 minutes and can only be used once. SMS login requires a configured SMS provider.</p></div>`;
  document.body.appendChild(screen);
  let method="email",step="request",destination="";
  const $=id=>document.getElementById(id);
  const error=m=>$("loginError").textContent=m||"";
  document.querySelectorAll(".login-tab").forEach(b=>b.addEventListener("click",()=>{
    method=b.dataset.method;step="request";$("otpArea").hidden=true;$("loginAction").textContent="Send verification code";
    document.querySelectorAll(".login-tab").forEach(x=>x.classList.toggle("active",x===b));
    $("identityLabel").textContent=method==="email"?"Email address":"Mobile number";
    $("loginIdentity").type=method==="email"?"email":"tel";
    $("loginIdentity").placeholder=method==="email"?"you@example.com":"+91 98765 43210";
    error("");
  }));
  async function api(path,payload){
    const res=await fetch(API_BASE+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const data=await res.json().catch(()=>({error:"Unexpected server response"}));
    if(!res.ok)throw new Error(data.error||"Request failed");
    return data;
  }
  $("loginAction").addEventListener("click",async()=>{
    const btn=$("loginAction");btn.disabled=true;error("");
    try{
      if(step==="request"){
        destination=$("loginIdentity").value.trim();
        if(!destination)throw new Error("Enter your "+(method==="email"?"email address.":"mobile number."));
        const data=await api("/api/request-otp",{method,destination});
        step="verify";$("otpArea").hidden=false;$("loginHeading").textContent="Check your "+(method==="email"?"inbox":"phone");
        $("loginSub").textContent="Enter the one-time code sent to "+destination+".";
        $("loginAction").textContent="Verify and sign in";$("loginOtp").focus();
        if(data.message) $("loginSub").textContent=data.message;
      }else{
        const otp=$("loginOtp").value.trim();if(!/^\d{6}$/.test(otp))throw new Error("Enter the 6-digit code.");
        const data=await api("/api/verify-otp",{method,destination,otp});
        sessionStorage.setItem("polymath_session",data.token);
        sessionStorage.setItem("polymath_role",data.role);
        screen.remove();app.style.display="";
        const roleSelect=document.querySelector('.top-actions select[aria-label="Preview role"]');
        if(roleSelect){roleSelect.value=data.role;roleSelect.disabled=true;roleSelect.title="Role assigned by the server";}
        if(typeof render==="function"){currentRole=data.role;page="Overview";render();}
      }
    }catch(e){error(e.message||"Unable to complete sign in.");}
    finally{btn.disabled=false;}
  });
  // No client-side bypass: a fresh page load requires a new OTP.
})();