import "./glass.js";

const product = document.querySelector(".product");
const showProduct = new IntersectionObserver(
  ([entry]) => {
    if (!entry.isIntersecting) return;
    product.classList.add("in-view");
    showProduct.disconnect();
  },
  { threshold: 0.08 },
);
product.classList.add("reveal-ready");
showProduct.observe(product);
