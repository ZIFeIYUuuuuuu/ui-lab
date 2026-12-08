export function mount(root){
  root.innerHTML='<div class="card"><div class="front"><b>▧</b><span class="brand"></span><strong>••••　••••　••••　••••</strong></div><div class="back"><i></i><span>安全码　▧</span></div></div><div class="fields"><label>银行卡号<input inputmode="numeric" autocomplete="off" placeholder="1234 1234 1234 1234"></label><label>有效期<input inputmode="numeric" placeholder="MM/YY"></label><label>安全码<input inputmode="numeric" placeholder="CVC"></label></div>'
  const [number,expiry,code]=root.querySelectorAll('input'),brand=root.querySelector('.brand')
  const digits=s=>s.replace(/\D/g,'')
  function format(field,max,convert){
    const count=digits(field.value.slice(0,field.selectionStart)).length
    field.value=convert(digits(field.value).slice(0,max))
    let pos=0
    while(pos<field.value.length && digits(field.value.slice(0,pos)).length<count)pos++
    field.setSelectionRange(pos,pos)
  }
  number.oninput=()=>{
    const n=digits(number.value), name=/^4/.test(n)?'Visa':/^3[47]/.test(n)?'Amex':/^5[1-5]/.test(n)||(Number(n.slice(0,4))>=2221&&Number(n.slice(0,4))<=2720)?'Mastercard':''
    format(number,name==='Amex'?15:19,s=>s.match(/.{1,4}/g)?.join(' ')||'')
    if(brand.dataset.name!==name){
      brand.dataset.name=name
      brand.innerHTML='<svg viewBox="0 0 72 28" width="72" height="28" role="img" aria-label="'+(name||'银行卡')+'">'+({Visa:'<text x="12" y="21" font-size="22" font-weight="900" font-style="italic" fill="white">VISA</text>',Mastercard:'<circle cx="38" cy="14" r="12" fill="#eb3538"/><circle cx="52" cy="14" r="12" fill="#ffad16" opacity=".88"/>',Amex:'<rect x="10" width="60" height="28" rx="4" fill="#1878ba"/><text x="15" y="19" font-weight="800" fill="white">AMEX</text>'}[name]||'')+'</svg>'
    }
    root.querySelector('strong').textContent=number.value||'••••　••••　••••　••••'
    code.maxLength=name==='Amex'?4:3;code.value=code.value.slice(0,code.maxLength)
  }
  expiry.oninput=()=>format(expiry,4,s=>s.replace(/^(\d{2})(\d)/,'$1/$2'))
  code.maxLength=3;code.oninput=()=>format(code,code.maxLength,s=>s)
  code.onfocus=()=>root.classList.add('reverse');code.onblur=()=>root.classList.remove('reverse')
}
