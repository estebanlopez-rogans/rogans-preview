(function(){
var cards=[].slice.call(document.querySelectorAll('.card'));
document.querySelectorAll('[data-f]').forEach(function(b){b.addEventListener('click',function(){
 document.querySelectorAll('[data-f]').forEach(function(x){x.classList.toggle('on',x===b)});
 var f=b.getAttribute('data-f');cards.forEach(function(c){c.classList.toggle('hide',f!=='all'&&c.getAttribute('data-angle')!==f)});});});
document.querySelectorAll('[data-v]').forEach(function(b){b.addEventListener('click',function(){
 document.querySelectorAll('[data-v]').forEach(function(x){x.classList.toggle('on',x===b)});
 document.body.setAttribute('data-view',b.getAttribute('data-v'));});});
document.querySelectorAll('.slider input').forEach(function(i){i.addEventListener('input',function(){i.parentNode.style.setProperty('--p',i.value+'%')})});
})();
