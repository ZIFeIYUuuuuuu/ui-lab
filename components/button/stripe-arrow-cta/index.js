export function mount(root) {
  const links = [
    ['primary','主按钮','开始使用','https://dashboard.stripe.com/register'],
    ['secondary','次按钮','联系销售','https://stripe.com/contact/sales'],
    ['text','文本链接','查看文档','https://docs.stripe.com/']
  ]
  root.innerHTML = links.map(([variant,label,text,url])=>`<div class="cta-row"><span>${label}</span><a class="stripe-cta ${variant}" href="${url}" target="_blank" rel="noopener">${text}<svg aria-hidden="true" viewBox="0 0 18 16"><path class="shaft" d="M3 8h10"/><path class="tip" d="m8 3 5 5-5 5"/></svg></a></div>`).join('')
}
