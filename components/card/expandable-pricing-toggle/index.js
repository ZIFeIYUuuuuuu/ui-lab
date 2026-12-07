class ExpandablePricingToggle extends HTMLElement {
  connectedCallback() {
    const plans = [['个人版','Personal',25,20,'3 个项目 · 5 GB 空间'],['工作室','Studio',60,48,'不限项目 · 100 GB 空间']];
    this.innerHTML = '<nav aria-label="计费周期"><button aria-pressed="true">按月</button><button aria-pressed="false">按年 · 省 20%</button></nav><section>' + plans.map(([name,en,month,year,detail]) =>
      `<article><small>${en}</small><h2>${name}</h2><div class="price" aria-hidden="true">¥<b><i>${month}<br>${year}</i></b><em>/ 月</em></div><output></output><footer>${detail}</footer></article>`
    ).join('') + '</section>';
    const buttons = this.querySelectorAll('button');
    const update = annual => {
      this.toggleAttribute('annual',annual);
      buttons.forEach((b,i)=> b.setAttribute('aria-pressed',String(Boolean(i)===annual)));
      this.querySelectorAll('output').forEach((out,i)=> {
        out.textContent = annual ? `每年支付 ¥${plans[i][3]*12}` : `每月支付 ¥${plans[i][2]}`;
      });
    };
    buttons.forEach((button,i)=> button.onclick = ()=>update(Boolean(i)));
    update(false);
  }
}
customElements.define('expandable-pricing-toggle',ExpandablePricingToggle);
