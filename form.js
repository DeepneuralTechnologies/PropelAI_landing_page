// Replaces the "Send us a message" form with the GoHighLevel (GHL) form.
// Build order: node build.js && node words.js && node contact.js && node form.js
const fs=require('fs');
let html=fs.readFileSync('propelai.html','utf8');
function sub(re,repl){ if(!re.test(html)) throw new Error('not found: '+re); html=html.replace(re,()=>repl); }

const ID='4JLmbyj1rbBCeF1pplIy';
const embed=`<iframe src="https://api.leadconnectorhq.com/widget/form/${ID}" style="display: block; width: calc(100% + 52px); height: 830px; margin: -30px -26px -6px; border: none" id="inline-${ID}" data-layout="{'id':'INLINE'}" data-trigger-type="alwaysShow" data-trigger-value="" data-activation-type="alwaysActivated" data-activation-value="" data-deactivation-type="neverDeactivate" data-deactivation-value="" data-form-name="Website - Send Us a Message" data-layout-iframe-id="inline-${ID}" data-form-id="${ID}" title="Send us a message"></iframe>
<script src="https://link.msgsndr.com/js/form_embed.js"></script>`;

// the old fields and the Send button -> GHL form
sub(/(?<=Send us a message<\/h3>\s*)<div style="display: grid;(?:(?!<\/section>)[\s\S])*?<a class="btn" id="send-btn"[\s\S]*?<\/a>/, embed);

// the form card: white, tight padding, about as wide as the GHL form so there is no empty space beside it
sub(/flex: 999 1 480px; min-width: 0; background: #FBFAF6; color: #2A2C30; border-radius: 24px; padding: 32px; display: flex; flex-direction: column; gap: 18px; position: relative">(?=\s*<h3[^>]*>Send us a message)/, 'flex: 0 1 560px; min-width: 0; max-width: 560px; margin-left: auto; background: #FFFFFF; color: #2A2C30; border-radius: 24px; padding: 26px 26px 0; display: flex; flex-direction: column; gap: 0; position: relative; overflow: hidden">');

// the old mailto submit script
sub(/\(function\(\)\{\s*function v\(id\)\{return document\.getElementById\(id\)\.value;\}[\s\S]*?\}\);\s*\}\)\(\);\s*/, '');

// the paper-plane animation that played on Send
sub(/\/\* paper plane on a valid send \*\/[\s\S]*?a\.addEventListener\('complete',function\(\)\{a\.destroy\(\);box\.remove\(\);\}\);\s*\}\);\s*/, '');
sub(/#plane\{[^}]*\}\s*/, '');

// make the "Email us" card smaller and quieter, so Schedule a call and the form stand out
const s=(a,b)=>{ if(!html.includes(a)) throw new Error('not found: '+a.slice(0,60)); html=html.replace(a,()=>b); };
s('gap: 14px; background: #22252A; border: 1px solid #34373E; border-radius: 18px; padding: 18px 20px; text-decoration: none; color: #FBFAF6;',
  'gap: 10px; background: transparent; border: 1px solid #34373E; border-radius: 12px; padding: 8px 14px 8px 8px; text-decoration: none; color: #C9CBD0;');
s('<span style="width: 44px; height: 44px; border-radius: 12px; background: #12A594; display: flex; align-items: center; justify-content: center"><svg width="20" height="20"',
  '<span style="width: 30px; height: 30px; border-radius: 8px; background: #12A594; display: flex; align-items: center; justify-content: center"><svg width="15" height="15"');
s('<span style="font-size: 12px; color: #A9ACB3; letter-spacing: 1px; text-transform: uppercase; font-weight: 700">Email us</span><span style="font-size: 17px; font-weight: 700">',
  '<span style="font-size: 10px; color: #A9ACB3; letter-spacing: 1px; text-transform: uppercase; font-weight: 700">Email us</span><span style="font-size: 14px; font-weight: 600">');

// footer: link to the privacy policy
s('<span>© 2026 PropelAI. All rights reserved.</span>',
  '<span>© 2026 PropelAI. All rights reserved. · <a href="privacy.html" style="color: #0B7A6D">Privacy Policy</a></span>');

// footer: social media icons.
// PLACEHOLDER LINKS: replace each one with your real profile URL (and the same ones in privacy.html).
const SOCIAL=[
  ['LinkedIn','https://www.linkedin.com/','<path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z"/>'],
  ['Instagram','https://www.instagram.com/','<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor"/>'],
  ['Facebook','https://www.facebook.com/','<path fill="currentColor" d="M14 8.5V6.8c0-.8.5-1.3 1.4-1.3H17V2.2C16.6 2.1 15.4 2 14 2c-2.9 0-4.6 1.7-4.6 4.8v1.7H6.5V12h2.9v10H14V12h2.8l.5-3.5H14z"/>'],
  ['YouTube','https://www.youtube.com/','<path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/>'],
  ['X','https://x.com/','<path fill="currentColor" d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z"/>'],
];
const icons='<style>.soc{display:flex;gap:10px;align-items:center}.soc a{width:36px;height:36px;border-radius:50%;border:1px solid #E0D9C8;display:flex;align-items:center;justify-content:center;color:#4B4E55;transition:color .2s,background .2s,border-color .2s}.soc a:hover{color:#FFFFFF;background:#12A594;border-color:#12A594}</style>\n<span class="soc">'+
  SOCIAL.map(([n,u,p])=>`<a href="${u}" target="_blank" rel="noopener" aria-label="PropelAI on ${n}" title="${n}"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">${p}</svg></a>`).join('')+'</span>\n';
s('— Investor Growth, Powered by AI</span>\n<span>© 2026', '— Investor Growth, Powered by AI</span>\n'+icons+'<span>© 2026');
s('justify-content: space-between; gap: 16px; font-size: 14px; color: #6B6E75">', 'justify-content: space-between; align-items: center; gap: 16px; font-size: 14px; color: #6B6E75">');

fs.writeFileSync('propelai.html',html);
console.log('ok');
