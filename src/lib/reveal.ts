// Progressive enhancement: content is visible without JavaScript and with reduced motion.
export function reveal(node:HTMLElement){
 if(typeof window==='undefined'||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 node.dataset.reveal='pending';
 const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){node.dataset.reveal='visible';observer.disconnect();}},{threshold:0.04,rootMargin:'0px 0px 30px 0px'});
 observer.observe(node);return{destroy(){observer.disconnect();delete node.dataset.reveal;}};
}
