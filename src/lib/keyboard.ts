/**
 * Runs before the first paint (inline in <head>) and sets `data-kbd` on <html>: `mac` (⌘ shortcuts) or `ctrl` when the
 * device has a keyboard, `none` on touch-only devices (phones, tablets without a keyboard), where shortcut hints hide.
 * A fine pointer that can hover means a computer or a tablet with a trackpad keyboard; pressing Tab or a modifier
 * key (virtual keyboards have neither) also counts, for tablets with a keyboard but no trackpad. The `kbd`, `kbd-mac`
 * and `kbd-ctrl` CSS variants (globals.css) read it, so the server render fits every device and nothing flashes.
 */
export const KEYBOARD_SCRIPT = `(function(){try{var d=document.documentElement,n=navigator,p=(n.userAgentData&&n.userAgentData.platform)||n.platform||"",mac=/mac|iphone|ipad|ipod/i.test(p)||/Mac OS X/.test(n.userAgent),m=matchMedia("(any-hover: hover) and (any-pointer: fine)"),k=false,s=function(){d.dataset.kbd=m.matches||k?(mac?"mac":"ctrl"):"none"};s();m.addEventListener("change",s);addEventListener("keydown",function(e){if(!k&&(e.key==="Tab"||e.metaKey||e.ctrlKey||e.altKey)){k=true;s()}},true)}catch(e){}})()`;
