const fs=require('fs');
let html=fs.readFileSync('propelai.html','utf8');
function sub(find,repl){ if(!html.includes(find)) throw new Error('not found: '+find.slice(0,60)); html=html.replace(find,()=>repl); }

// Schedule a call button: opens the 15-minute booking page.
const href='https://api.leadconnectorhq.com/widget/bookings/call-for-15-min';
const button=`
<a class="btn" id="book-btn" href="${href}" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 10px; align-self: flex-start; background: #E3A532; color: #15171A; text-decoration: none; font-weight: 700; font-size: 16px; padding: 16px 28px; border-radius: 999px"><svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="3" width="11" height="10.5" rx="1.5" fill="none" stroke="#15171A" stroke-width="1.6"></rect><path d="M2.5 6.5 H13.5 M5.5 1.5 V4 M10.5 1.5 V4" fill="none" stroke="#15171A" stroke-width="1.6" stroke-linecap="round"></path></svg>Schedule a call <span class="ar">→</span></a>`;
const marker='team.propelai@gmail.com</span></span>\n</a>';
sub(marker, marker+button);

// reject badly formed email addresses, not just empty ones
sub("if(!v('f-name')||!v('f-email')){","if(!v('f-name')||!v('f-email')||!document.getElementById('f-email').checkValidity()){");
sub("(v('f-name')?document","(v('f-name')?document");
sub("||!document.getElementById('f-email').value)return;","||!document.getElementById('f-email').value||!document.getElementById('f-email').checkValidity())return;");
fs.writeFileSync('propelai.html',html);
console.log('ok');
